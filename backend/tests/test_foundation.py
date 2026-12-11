import uuid

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.main import app
from app.models import Base, Confidence, Finding, Investigation, Verification


def test_health():
    body = TestClient(app).get("/api/v1/health").json()
    assert body["status"] == "ok"
    assert body["database"] in {"ok", "not_configured", "unreachable"}


def test_schema_round_trip():
    engine = create_engine("sqlite://")
    Base.metadata.create_all(engine)
    with Session(engine) as s:
        finding = Finding(
            rule_id="upfront_payment", weight=40, explanation="Asks for a fee",
            evidence="Pay Rs 2,000", confidence=Confidence.HIGH,
            status=Verification.SUSPICIOUS,
        )
        inv = Investigation(owner_id=uuid.uuid4(), input_text="x",
                            ruleset_version="0", findings=[finding])
        s.add(inv)
        s.commit()
        assert s.get(Investigation, inv.id).findings[0].weight == 40
