import uuid
from datetime import datetime, timezone
from typing import Any
from urllib.parse import quote_plus

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field, HttpUrl, field_validator
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.db import engine
from app.models import Base, CompanyInvestigation

Base.metadata.create_all(bind=engine, tables=[CompanyInvestigation.__table__])
router = APIRouter(prefix="/api/v1/companies", tags=["company intelligence"])

class CompanyInvestigationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    company_name: str = Field(min_length=2, max_length=240)
    website: HttpUrl | None = None
    cin: str | None = Field(default=None, max_length=32)
    gstin: str | None = Field(default=None, max_length=32)
    recruiter_email: str | None = Field(default=None, max_length=320)

    @field_validator("website", mode="before")
    @classmethod
    def blank_website(cls, value):
        return value or None

    @field_validator("cin", "gstin", "recruiter_email", mode="before")
    @classmethod
    def blank_optional(cls, value):
        return value or None


def build_report(body: CompanyInvestigationRequest, investigation_id: str, created_at: datetime) -> dict[str, Any]:
    q = quote_plus(body.company_name)
    # These are search destinations, not claims that a source was queried.
    sources = [
        {"name": "MCA company/LLP master data", "url": f"https://www.google.com/search?q={q}+site%3Amca.gov.in+company+master+data", "purpose": "Look for legal name, CIN/LLPIN, incorporation date and current status."},
        {"name": "GST taxpayer search", "url": "https://services.gst.gov.in/services/searchtp", "purpose": "Check GST registration where applicable; absence of GSTIN is not proof of fraud."},
        {"name": "Company website", "url": str(body.website) if body.website else f"https://www.google.com/search?q={q}+official+website", "purpose": "Compare website identity, contact details and careers information."},
        {"name": "Employee reviews – AmbitionBox", "url": f"https://www.google.com/search?q={q}+site%3Aambitionbox.com+reviews", "purpose": "Find employee feedback; review coverage may be limited or biased."},
        {"name": "Employee reviews – Glassdoor", "url": f"https://www.google.com/search?q={q}+site%3Aglassdoor.co.in+reviews", "purpose": "Find employee feedback and workplace ratings."},
        {"name": "Employee reviews – Indeed", "url": f"https://www.google.com/search?q={q}+site%3Ain.indeed.com+cmp+reviews", "purpose": "Find available employer reviews."},
        {"name": "LinkedIn company presence", "url": f"https://www.google.com/search?q={q}+site%3Alinkedin.com%2Fcompany", "purpose": "Check public company presence and compare claimed affiliation."},
    ]
    return {
        "investigation_id": investigation_id, "created_at": created_at.isoformat(),
        "company": {"name_submitted": body.company_name, "website_submitted": str(body.website) if body.website else None, "cin_submitted": body.cin, "gstin_submitted": body.gstin, "recruiter_email_submitted": body.recruiter_email},
        "identity_status": "not_independently_verified",
        "registration": {"status": "not_checked", "legal_name": None, "cin_or_llpin": None, "incorporation_date": None, "company_status": None, "gstin_status": "not_checked", "note": "No government registry lookup has been performed by this version."},
        "reputation": {"status": "not_connected", "overall_rating": None, "review_count": None, "sources": [], "note": "Ratings and review counts are not fabricated. Connect authorized review data sources or add sourced review evidence."},
        "departments": {"status": "not_connected", "items": [], "note": "Department-level ratings require actual department-tagged reviews and a sufficient sample size."},
        "recruiter": {"status": "not_verified", "email": body.recruiter_email, "note": "An email address alone does not establish the sender's identity or company affiliation."},
        "risk_guidance": [
            "A company missing from a registry search is not automatically fraudulent; it may be a proprietorship, partnership, new business or use a different legal name.",
            "A registered company can still be impersonated by a fraudulent recruiter.",
            "Employee ratings describe reported workplace experience; they are not proof that a specific job offer is genuine or fraudulent.",
        ],
        "research_sources": sources,
        "next_steps": ["Compare the submitted name with the legal name on official records.", "Check whether the recruiter uses a company-controlled contact channel.", "Compare the job with the company's official careers page.", "Review employee feedback and record the source, review count and date.", "Investigate any request for money, OTPs, banking credentials or unnecessary identity documents."],
    }

@router.post("/investigate")
def investigate_company(body: CompanyInvestigationRequest):
    now = datetime.now(timezone.utc)
    investigation_id = str(uuid.uuid4())
    report = build_report(body, investigation_id, now)
    try:
        with Session(engine) as session, session.begin():
            session.add(CompanyInvestigation(id=investigation_id, company_name=body.company_name, website=str(body.website) if body.website else None, cin=body.cin, gstin=body.gstin, recruiter_email=body.recruiter_email, created_at=now, report=report))
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Company investigation could not be saved. Please try again.") from exc
    return report

@router.get("/history")
def company_history(limit: int = Query(30, ge=1, le=100)):
    try:
        with Session(engine) as session:
            rows = session.scalars(select(CompanyInvestigation).order_by(CompanyInvestigation.created_at.desc()).limit(limit))
            return [row.report for row in rows]
    except SQLAlchemyError as exc:
        raise HTTPException(status_code=503, detail="Company investigation history is unavailable.") from exc
