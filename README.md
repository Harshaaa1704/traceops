# TraceOps — AI Support & Incident Triage System

A human-in-the-loop AI triage app for customer support tickets. Incoming tickets are checked against a policy rulebook, validated with strict JSON schemas, double-checked by deterministic Python safety rules, and routed either to an auto-drafted response or a manager approval queue with audit logs.

## Run Locally

### 1. Backend
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell
pip install -r requirements.txt
copy .env.example .env
# Add your GEMINI_API_KEY to backend/.env (optional: deterministic fallback works without it)
uvicorn app.main:app --reload --port 8000