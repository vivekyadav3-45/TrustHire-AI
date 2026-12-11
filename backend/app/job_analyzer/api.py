import logging
import uuid
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import engine
from app.job_analyzer.engine import analyze
from app.models import Base, JobInvestigation

# Create only the analyzer's table; preserve the existing application's schema.
Base.metadata.create_all(bind=engine, tables=[JobInvestigation.__table__])


class JobRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    description: str = Field(min_length=1, max_length=20000)
    job_url: HttpUrl | None = None
    input_source: Literal["paste", "email", "message", "job_board", "other"] = "paste"

    @field_validator("job_url", mode="before")
    @classmethod
    def blank_url(cls, value):
        return value or None


router = APIRouter(prefix="/api/v1", tags=["job analyzer"])


@router.post("/analyze/job")
def analyze_job(body: JobRequest):
    url = str(body.job_url) if body.job_url else None
    now = datetime.now(timezone.utc)
    report = {
        "investigation_id": str(uuid.uuid4()),
        "created_at": now.isoformat(),
        "input_source": body.input_source,
        **analyze(body.description, url),
    }
    try:
        with Session(engine) as session, session.begin():
            session.add(JobInvestigation(
                id=report["investigation_id"], created_at=now, report=report
            ))
    except SQLAlchemyError:
        logging.exception("Could not save job investigation")
        raise HTTPException(status_code=503, detail="The investigation could not be saved. Please try again.")
    return report


@router.get("/investigations")
def history(limit: int = Query(50, ge=1, le=200)):
    try:
        with Session(engine) as session:
            rows = session.scalars(
                select(JobInvestigation)
                .order_by(JobInvestigation.created_at.desc())
                .limit(limit)
            )
            return [row.report for row in rows]
    except SQLAlchemyError:
        logging.exception("Could not load job investigation history")
        raise HTTPException(status_code=503, detail="Investigation history is temporarily unavailable.")
