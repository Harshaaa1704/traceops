from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AuditLog, Decision, Ticket
from app.schemas import StatsOut, TicketCreate, TicketOut
from app.services.ai_triage import run_ai_triage
from app.services.safety_rules import apply_safety_guardrails

router = APIRouter(prefix="/tickets", tags=["tickets"])


@router.post("", response_model=TicketOut)
def create_and_triage_ticket(payload: TicketCreate, db: Session = Depends(get_db)):
    existing = db.query(Ticket).filter(Ticket.idempotency_key == payload.idempotency_key).first()
    if existing:
        return existing

    ticket = Ticket(
        idempotency_key=payload.idempotency_key,
        customer_email=payload.customer_email,
        subject=payload.subject,
        body=payload.body,
        claimed_amount_inr=payload.claimed_amount_inr,
        status="PROCESSING",
    )
    db.add(ticket)
    db.flush()

    db.add(
        AuditLog(
            ticket_id=ticket.id,
            actor="webhook",
            action="INGESTED",
            detail=f"Ticket ingested with idempotency key {payload.idempotency_key}.",
        )
    )

    ai_out, provider_mode = run_ai_triage(payload.subject, payload.body, payload.claimed_amount_inr)
    esc_required, esc_reason, status = apply_safety_guardrails(
        ai_out, payload.subject, payload.body, payload.claimed_amount_inr
    )

    decision = Decision(
        ticket_id=ticket.id,
        category=ai_out.category,
        severity=ai_out.severity,
        confidence=ai_out.confidence,
        citation=ai_out.citation,
        proposed_reply=ai_out.proposed_reply,
        final_reply=None if esc_required else ai_out.proposed_reply,
        escalation_required=esc_required,
        escalation_reason=esc_reason,
        provider_mode=provider_mode,
    )
    ticket.status = status
    db.add(decision)

    db.add(
        AuditLog(
            ticket_id=ticket.id,
            actor=provider_mode,
            action="TRIAGED",
            detail=f"Category={ai_out.category}, Citation={ai_out.citation}, Status={status}.",
        )
    )

    db.commit()
    db.refresh(ticket)
    return ticket


@router.get("", response_model=list[TicketOut])
def list_tickets(status: str | None = None, db: Session = Depends(get_db)):
    query = db.query(Ticket).order_by(Ticket.id.desc())
    if status:
        query = query.filter(Ticket.status == status)
    return query.all()


@router.get("/stats/summary", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)):
    tickets = db.query(Ticket).all()
    total = len(tickets)
    auto_drafted = sum(1 for t in tickets if t.status == "AUTO_DRAFTED")
    pending = sum(1 for t in tickets if t.status == "PENDING_APPROVAL")
    approved = sum(1 for t in tickets if t.status in ("APPROVED", "EDITED"))
    rejected = sum(1 for t in tickets if t.status == "REJECTED")

    decisions = [t.decision for t in tickets if t.decision is not None]
    escalated_count = sum(1 for d in decisions if d.escalation_required)
    avg_conf = sum(d.confidence for d in decisions) / len(decisions) if decisions else 0.0

    return StatsOut(
        total_tickets=total,
        auto_drafted=auto_drafted,
        pending_approval=pending,
        approved_or_edited=approved,
        rejected=rejected,
        escalation_rate=round((escalated_count / total) * 100, 1) if total else 0.0,
        avg_confidence=round(avg_conf * 100, 1),
    )


@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket