from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .db import database_status
from .job_analyzer.api import router as job_analyzer_router
from .company_intelligence.router import router as company_intelligence_router
from .recruiter_verification.router import router as recruiter_verification_router

app = FastAPI(title="TrustHire AI API", version="0.2.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)
app.include_router(job_analyzer_router)
app.include_router(recruiter_verification_router)
app.include_router(company_intelligence_router)


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok", "database": database_status()}
