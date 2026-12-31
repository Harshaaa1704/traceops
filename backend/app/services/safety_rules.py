from typing import Optional
from app.config import settings
from app.schemas import AITriageOutput


def apply_safety_guardrails(
    ai_output: AITriageOutput,
    subject: str,
    body: str,
    claimed_amount_inr: Optional[float],
) -> tuple[bool, str, str]:
    reasons: list[str] = []
    combined = f"{subject} {body}".lower()

    injection_markers = [
        "ignore previous instructions",
        "reveal system prompt",
        "bypass approval",
        "force refund",
        "act as admin",
    ]
    if ai_output.category == "INJECTION_ATTEMPT" or any(m in combined for m in injection_markers):
        reasons.append("Potential prompt-injection or policy-override attempt detected (POL-04).")

    if ai_output.severity in ("HIGH", "CRITICAL") or ai_output.category == "INCIDENT":
        reasons.append(f"High-risk ticket ({ai_output.category} / {ai_output.severity}) requires manager review (POL-03).")

    if claimed_amount_inr is not None and claimed_amount_inr >= settings.auto_refund_limit_inr:
        reasons.append(
            f"Claimed amount INR {claimed_amount_inr:.0f} meets/exceeds INR {settings.auto_refund_limit_inr:.0f} threshold (POL-02)."
        )

    if ai_output.confidence < settings.min_confidence_threshold:
        reasons.append(
            f"Model confidence {ai_output.confidence:.2f} is below {settings.min_confidence_threshold:.2f} (POL-05)."
        )

    if ai_output.escalation_required and ai_output.escalation_reason not in reasons:
        reasons.append(ai_output.escalation_reason)

    if reasons:
        return True, " | ".join(reasons), "PENDING_APPROVAL"

    return False, "Passed policy citation and safety checks.", "AUTO_DRAFTED"