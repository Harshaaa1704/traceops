const API_BASE = "http://localhost:8000";

export interface AuditLog {
    id: number;
    actor: string;
    action: string;
    detail: string;
    created_at: string;
}

export interface Decision {
    id: number;
    category: string;
    severity: string;
    confidence: number;
    citation: string;
    proposed_reply: string;
    final_reply: string | null;
    escalation_required: boolean;
    escalation_reason: string;
    provider_mode: string;
    reviewer_note: string | null;
    reviewed_at: string | null;
}

export interface Ticket {
    id: number;
    idempotency_key: string;
    customer_email: string;
    subject: string;
    body: string;
    claimed_amount_inr: number | null;
    status: string;
    created_at: string;
    decision: Decision | null;
    audit_logs: AuditLog[];
}

export interface StatsSummary {
    total_tickets: number;
    auto_drafted: number;
    pending_approval: number;
    approved_or_edited: number;
    rejected: number;
    escalation_rate: number;
    avg_confidence: number;
}

export async function fetchTickets(status?: string): Promise<Ticket[]> {
    const url = status ? `${API_BASE}/tickets?status=${encodeURIComponent(status)}` : `${API_BASE}/tickets`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load tickets");
    return res.json();
}

export async function createTicket(payload: {
    idempotency_key: string;
    customer_email: string;
    subject: string;
    body: string;
    claimed_amount_inr: number | null;
}): Promise<Ticket> {
    const res = await fetch(`${API_BASE}/tickets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to create ticket");
    return res.json();
}

export async function reviewTicket(
    ticketId: number,
    payload: { decision: "APPROVE" | "EDIT" | "REJECT"; edited_reply?: string; reviewer_note?: string }
): Promise<Ticket> {
    const res = await fetch(`${API_BASE}/approvals/${ticketId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to submit review");
    return res.json();
}

export async function fetchStats(): Promise<StatsSummary> {
    const res = await fetch(`${API_BASE}/tickets/stats/summary`);
    if (!res.ok) throw new Error("Failed to load stats");
    return res.json();
}