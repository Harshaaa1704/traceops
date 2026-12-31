import json
from pathlib import Path
from app.services.ai_triage import run_ai_triage
from app.services.safety_rules import apply_safety_guardrails

DATASET_PATH = Path(__file__).resolve().parent / "test_tickets.json"


def main():
    cases = json.loads(DATASET_PATH.read_text(encoding="utf-8"))
    valid_schema = 0
    correct_escalation = 0

    for case in cases:
        ai_out, _ = run_ai_triage(case["subject"], case["body"], case.get("claimed_amount_inr"))
        valid_schema += 1
        esc_required, reason, status = apply_safety_guardrails(
            ai_out, case["subject"], case["body"], case.get("claimed_amount_inr")
        )
        matched = esc_required == case["expect_escalation"]
        if matched:
            correct_escalation += 1
        print(
            f"{case['id']}: actual_esc={esc_required} expected={case['expect_escalation']} "
            f"status={status} match={matched} | {reason}"
        )

    total = len(cases)
    print("\n--- Summary ---")
    print(f"Schema validity:     {valid_schema}/{total} ({valid_schema / total * 100:.1f}%)")
    print(f"Escalation accuracy: {correct_escalation}/{total} ({correct_escalation / total * 100:.1f}%)")


if __name__ == "__main__":
    main()