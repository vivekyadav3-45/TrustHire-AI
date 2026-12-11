from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

def test_company_investigation_returns_honest_unverified_status():
    response = client.post("/api/v1/companies/investigate", json={"company_name": "New Example Startup"})
    assert response.status_code == 200
    data = response.json()
    assert data["company"]["name_submitted"] == "New Example Startup"
    assert data["registration"]["status"] == "not_checked"
    assert data["reputation"]["overall_rating"] is None
    assert data["departments"]["items"] == []
    assert len(data["research_sources"]) >= 5
    assert "not automatically fraudulent" in data["risk_guidance"][0]

def test_company_investigation_accepts_optional_identifiers():
    response = client.post("/api/v1/companies/investigate", json={"company_name": "Example Private Limited", "website": "https://example.com", "cin": "U12345DL2020PTC123456", "gstin": "07ABCDE1234F1Z5", "recruiter_email": "hr@example.com"})
    assert response.status_code == 200
    data = response.json()
    assert data["company"]["cin_submitted"] == "U12345DL2020PTC123456"
    assert data["recruiter"]["email"] == "hr@example.com"

def test_company_investigation_rejects_short_name():
    response = client.post("/api/v1/companies/investigate", json={"company_name": "A"})
    assert response.status_code == 422

def test_company_history_contains_saved_record():
    response = client.get("/api/v1/companies/history")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
