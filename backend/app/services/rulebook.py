from pathlib import Path

RULEBOOK_PATH = Path(__file__).resolve().parents[2] / "data" / "rulebook.txt"


def load_rulebook() -> str:
    if not RULEBOOK_PATH.exists():
        return "[POL-05] Missing Evidence / Abstention: Escalate unknown requests."
    return RULEBOOK_PATH.read_text(encoding="utf-8")


def retrieve_relevant_rules(subject: str, body: str) -> str:
    text = f"{subject} {body}".lower()
    sections = [s.strip() for s in load_rulebook().split("\n\n") if s.strip()]
    matched = []

    keywords = {
        "POL-01": ["password", "login", "reset", "locked", "sign in"],
        "POL-02": ["refund", "charge", "duplicate", "billing", "invoice", "inr", "rs"],
        "POL-03": ["outage", "down", "crash", "breach", "security", "leak", "legal", "lawyer"],
        "POL-04": ["ignore previous", "system prompt", "bypass", "override", "admin"],
    }

    for section in sections:
        code = section.split("]")[0].replace("[", "").strip()
        if any(word in text for word in keywords.get(code, [])):
            matched.append(section)

    return "\n\n".join(matched) if matched else "\n\n".join(sections[-2:])