from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AuditLog, Ticket
from app.schemas import ReviewRequest, TicketOut

router = APIRouter(prefix="/approvals", tags=["approvals"])


@router.post("/{ticket_id}/review", response_model=TicketOut)
def review_ticket(ticket_id: int, payload: ReviewRequest, db: Session = Depends(get_db)):
    ticket = db.query(Ticket).filter(Ticket.id == ticket_id).first()
    if not ticket or not ticket.decision:
        raise HTTPException(status_code=404, detail="Ticket or decision not found")

    decision = ticket.decision
    now = datetime.now(timezone.utc)

    if payload.decision == "APPROVE":
        ticket.status = "APPROVED"
        decision.final_reply = decision.proposed_reply
        action = "APPROVED"
    elif payload.decision == "EDIT":
        if not payload.edited_reply or not payload.edited_reply.strip():
            raise HTTPException(status_code=400, detail="edited_reply is required for EDIT")
        ticket.status = "EDITED"
        decision.final_reply = payload.edited_reply.strip()
        action = "EDITED_AND_APPROVED"
    else:
        ticket.status = "REJECTED"
        decision.final_reply = None
        action = "REJECTED"

    decision.reviewer_note = payload.reviewer_note
    decision.reviewed_at = now

    db.add(
        AuditLog(
            ticket_id=ticket.id,
            actor="manager",
            action=action,
            detail=payload.reviewer_note or f"Manager executed {action}.",
        )
    )

    db.commit()
    db.refresh(ticket)
    return ticket