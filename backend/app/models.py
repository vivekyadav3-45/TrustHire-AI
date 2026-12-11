import enum
import uuid
from datetime import datetime

from sqlalchemy import CheckConstraint, Enum, ForeignKey, JSON, String, Text, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class Verification(enum.StrEnum):
    VERIFIED = "verified"
    SUSPICIOUS = "suspicious"
    MISSING = "missing"
    INCONCLUSIVE = "inconclusive"


class Confidence(enum.StrEnum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Investigation(Base):
    __tablename__ = "investigations"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    owner_id: Mapped[uuid.UUID] = mapped_column(index=True)  # Supabase auth user
    input_text: Mapped[str] = mapped_column(Text)
    ruleset_version: Mapped[str] = mapped_column(String(20))
    created_at: Mapped[datetime] = mapped_column(server_default=func.now())
    findings: Mapped[list["Finding"]] = relationship(cascade="all, delete-orphan")


class Finding(Base):
    __tablename__ = "findings"
    __table_args__ = (CheckConstraint("weight BETWEEN 0 AND 100"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    investigation_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("investigations.id", ondelete="CASCADE"), index=True
    )
    rule_id: Mapped[str] = mapped_column(String(60))
    weight: Mapped[int]  # heuristic priority, NOT a fraud probability
    explanation: Mapped[str] = mapped_column(Text)
    evidence: Mapped[str] = mapped_column(Text)
    confidence: Mapped[Confidence] = mapped_column(Enum(Confidence))
    status: Mapped[Verification] = mapped_column(Enum(Verification))


class JobInvestigation(Base):
    """Persisted rule-based job-posting report; raw submitted text is not stored."""
    __tablename__ = "job_investigations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    created_at: Mapped[datetime] = mapped_column(nullable=False, index=True)
    report: Mapped[dict] = mapped_column(JSON, nullable=False)


class CompanyInvestigation(Base):
    """Company research workspace. External facts are never fabricated."""
    __tablename__ = "company_investigations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    company_name: Mapped[str] = mapped_column(String(240), index=True)
    website: Mapped[str | None] = mapped_column(String(500), nullable=True)
    cin: Mapped[str | None] = mapped_column(String(32), nullable=True)
    gstin: Mapped[str | None] = mapped_column(String(32), nullable=True)
    recruiter_email: Mapped[str | None] = mapped_column(String(320), nullable=True)
    created_at: Mapped[datetime] = mapped_column(nullable=False, index=True)
    report: Mapped[dict] = mapped_column(JSON, nullable=False)
