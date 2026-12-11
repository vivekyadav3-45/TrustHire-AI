import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.db import engine
from app.job_analyzer.api import router
from app.models import JobInvestigation

app = FastAPI()
app.include_router(router)
client = TestClient(app)


@pytest.fixture(autouse=True)
def clear_history():
    with Session(engine) as session, session.begin():
        session.execute(delete(JobInvestigation))


def post(body):
    return client.post("/api/v1/analyze/job", json=body)


def names(text):
    return [finding["indicator"] for finding in post({"description": text}).json()["findings"]]


@pytest.mark.parametrize("text,expected", [
    ("Pay a registration fee of Rs 500 to join.", "Upfront registration fee"),
    ("No experience, registration fee applies.", "Upfront registration fee"),
    ("100% job guarantee. Guaranteed placement for all.", "Guaranteed employment"),
    ("Send your bank account details and OTP.", "Banking information request"),
])
def test_detection(text, expected):
    assert expected in names(text)


def test_legitimate_and_negated():
    text = (
        "Acme Technologies Pvt Ltd is hiring a data analyst in Pune. You will build reports in SQL and Python, "
        "work with the finance team and present findings. Two interview rounds. We never ask for bank details "
        "and there is no registration fee. Apply through careers@acme.example with your resume and portfolio."
    )
    response = post({"description": text}).json()
    assert response["findings"] == []
    assert response["overall_assessment"] == "Low risk"


@pytest.mark.parametrize("body", [
    {}, {"description": "   "}, {"description": "x", "job_url": "javascript:1"},
    {"description": "x" * 20001}, {"description": "x", "input_source": "fax"},
])
def test_invalid(body):
    assert post(body).status_code == 422


def test_history_and_inconclusive():
    response = post({"description": "Acme Ltd needs staff", "job_url": ""})
    assert response.status_code == 200
    report = response.json()
    assert report["overall_assessment"] == "Inconclusive"
    history = client.get("/api/v1/investigations").json()
    assert history[0]["investigation_id"] == report["investigation_id"]
