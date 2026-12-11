from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import database_status
from .job_analyzer.api import router as job_analyzer_router

app = FastAPI(title="TrustHire AI API", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)
app.include_router(job_analyzer_router)


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok", "database": database_status()}
