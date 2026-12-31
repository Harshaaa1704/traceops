from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field


class TicketCreate(BaseModel):
    idempotency_key: str = Field(..., min_length=3, max_length=120)
    customer_email: str = Field(..., min_length=3, max_length=200)
    subject: str = Field(..., min_length=2, max_length=255)
    body: str = Field(..., min_length=3)
    claimed_amount_inr: Optional[float] = Field(default=None, ge=0)


class AITriageOutput(BaseModel):
    category: Literal["ACCOUNT", "REFUND", "INCIDENT", "INJECTION_ATTEMPT", "OTHER"]
    severity: Literal["LOW", "MEDIUM", "HIGH", "CRITICAL"]
    confidence: float = Field(..., ge=0.0, le=1.0)
    citation: str = Field(..., min_length=2, max_length=120)
    proposed_reply: str = Field(..., min_length=5)
    escalation_required: bool
    escalation_reason: str = Field(..., min_length=3)


class ReviewRequest(BaseModel):
    decision: Literal["APPROVE", "EDIT", "REJECT"]
    edited_reply: Optional[str] = None
    reviewer_note: Optional[str] = None


class AuditLogOut(BaseModel):
    id: int
    actor: str
    action: str
    detail: str
    created_at: datetime

    class Config:
        from_attributes = True


class DecisionOut(BaseModel):
    id: int
    category: str
    severity: str
    confidence: float
    citation: str
    proposed_reply: str
    final_reply: Optional[str]
    escalation_required: bool
    escalation_reason: str
    provider_mode: str
    reviewer_note: Optional[str]
    reviewed_at: Optional[datetime]

    class Config:
        from_attributes = True


class TicketOut(BaseModel):
    id: int
    idempotency_key: str
    customer_email: str
    subject: str
    body: str
    claimed_amount_inr: Optional[float]
    status: str
    created_at: datetime
    decision: Optional[DecisionOut]
    audit_logs: list[AuditLogOut] = []

    class Config:
        from_attributes = True


class StatsOut(BaseModel):
    total_tickets: int
    auto_drafted: int
    pending_approval: int
    approved_or_edited: int
    rejected: int
    escalation_rate: float
    avg_confidence: float