from datetime import datetime, timezone
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Ticket(Base):
    __tablename__ = "tickets"

    id = Column(Integer, primary_key=True, index=True)
    idempotency_key = Column(String(120), unique=True, index=True, nullable=False)
    customer_email = Column(String(200), nullable=False)
    subject = Column(String(255), nullable=False)
    body = Column(Text, nullable=False)
    claimed_amount_inr = Column(Float, nullable=True)
    status = Column(String(40), default="PENDING_APPROVAL", index=True)
    created_at = Column(DateTime, default=utc_now)

    decision = relationship("Decision", back_populates="ticket", uselist=False)
    audit_logs = relationship("AuditLog", back_populates="ticket", order_by="AuditLog.id.desc()")


class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), unique=True, nullable=False)
    category = Column(String(80), nullable=False)
    severity = Column(String(20), nullable=False)
    confidence = Column(Float, nullable=False)
    citation = Column(String(120), nullable=False)
    proposed_reply = Column(Text, nullable=False)
    final_reply = Column(Text, nullable=True)
    escalation_required = Column(Boolean, default=True)
    escalation_reason = Column(Text, nullable=False)
    provider_mode = Column(String(40), default="fallback")
    reviewer_note = Column(Text, nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    ticket = relationship("Ticket", back_populates="decision")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(Integer, ForeignKey("tickets.id"), nullable=False, index=True)
    actor = Column(String(80), nullable=False)
    action = Column(String(80), nullable=False)
    detail = Column(Text, nullable=False)
    created_at = Column(DateTime, default=utc_now)

    ticket = relationship("Ticket", back_populates="audit_logs")