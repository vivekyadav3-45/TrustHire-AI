
from fastapi import APIRouter
from pydantic import BaseModel, Field, HttpUrl, EmailStr
from typing import Optional

router = APIRouter(
    prefix="/api/v1/recruiters",
    tags=["Recruiter Verification"]
)


class RecruiterInvestigationRequest(BaseModel):
    recruiter_name: str = Field(min_length=2, max_length=120)
    company_name: str = Field(min_length=2, max_length=160)
    linkedin_url: Optional[HttpUrl] = None
    company_website: Optional[HttpUrl] = None
    recruiter_email: Optional[EmailStr] = None
    job_post_url: Optional[HttpUrl] = None


@router.get("/health")
def recruiter_health():
    return {
        "status": "ok",
        "module": "recruiter_verification"
    }


@router.post("/investigate")
def investigate_recruiter(
    request: RecruiterInvestigationRequest
):
    return {
        "status": "received",
        "verification_status": "not_independently_verified",
        "recruiter": {
            "name": request.recruiter_name,
            "linkedin_url": (
                str(request.linkedin_url)
                if request.linkedin_url else None
            ),
            "email": (
                str(request.recruiter_email)
                if request.recruiter_email else None
            )
        },
        "company": {
            "name": request.company_name,
            "website": (
                str(request.company_website)
                if request.company_website else None
            )
        },
        "job_post_url": (
            str(request.job_post_url)
            if request.job_post_url else None
        ),
        "findings": [],
        "message": (
            "Inputs received. External recruiter identity "
            "and company affiliation checks are not implemented yet."
        )
    }
