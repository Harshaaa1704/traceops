import { useState } from "react";
import { Ticket } from "../api";
import { StatusBadge } from "./StatusBadge";

interface Props {
    ticket: Ticket;
    showReviewActions?: boolean;
    onReview?: (ticketId: number, decision: "APPROVE" | "EDIT" | "REJECT", editedReply?: string, note?: string) => Promise<void>;
}

export function TicketCard({ ticket, showReviewActions = false, onReview }: Props) {
    const [editing, setEditing] = useState(false);
    const [editedReply, setEditedReply] = useState(ticket.decision?.proposed_reply ?? "");
    const [note, setNote] = useState("");
    const [busy, setBusy] = useState(false);

    const handleAction = async (decision: "APPROVE" | "EDIT" | "REJECT") => {
        if (!onReview) return;
        setBusy(true);
        try {
            await onReview(ticket.id, decision, decision === "EDIT" ? editedReply : undefined, note || undefined);
            setEditing(false);
        } finally {
            setBusy(false);
        }
    };

    return (
        <article
            style={{
                backgroundColor: "#ffffff",
                border: "1px solid #d6d9df",
                borderRadius: "6px",
                padding: "16px 18px",
                marginBottom: "12px",
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start" }}>
                <div>
                    <div style={{ fontSize: "12px", color: "#5c6470" }}>
                        #{ticket.id} · {ticket.customer_email}
                        {ticket.claimed_amount_inr !== null ? ` · INR ${ticket.claimed_amount_inr}` : ""}
                    </div>
                    <h3 style={{ margin: "4px 0 6px", fontSize: "16px", color: "#14181f" }}>{ticket.subject}</h3>
                </div>
                <StatusBadge status={ticket.status} />
            </div>

            <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#2d333b", lineHeight: 1.5 }}>{ticket.body}</p>

            {ticket.decision && (
                <div
                    style={{
                        backgroundColor: "#f8f9fa",
                        border: "1px solid #e3e6ea",
                        borderRadius: "4px",
                        padding: "10px 12px",
                        fontSize: "13px",
                    }}
                >
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", color: "#4b5563", marginBottom: "6px" }}>
                        <span><strong>Category:</strong> {ticket.decision.category}</span>
                        <span><strong>Severity:</strong> {ticket.decision.severity}</span>
                        <span><strong>Rule:</strong> {ticket.decision.citation}</span>
                        <span><strong>Confidence:</strong> {(ticket.decision.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <div style={{ color: "#14181f" }}>
                        <strong>Drafted Reply:</strong> {ticket.decision.final_reply ?? ticket.decision.proposed_reply}
                    </div>
                    {ticket.decision.escalation_required && (
                        <div style={{ color: "#7c4d00", marginTop: "6px" }}>
                            <strong>Guardrail Note:</strong> {ticket.decision.escalation_reason}
                        </div>
                    )}
                </div>
            )}

            {showReviewActions && ticket.status === "PENDING_APPROVAL" && (
                <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px solid #e5e7eb" }}>
                    {editing && (
                        <textarea
                            value={editedReply}
                            onChange={(e) => setEditedReply(e.target.value)}
                            rows={3}
                            style={{
                                width: "100%",
                                padding: "8px",
                                border: "1px solid #cbd5e1",
                                borderRadius: "4px",
                                marginBottom: "8px",
                                fontFamily: "inherit",
                            }}
                        />
                    )}
                    <input
                        type="text"
                        placeholder="Optional reviewer note (e.g., Verified order ID)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "7px 10px",
                            border: "1px solid #cbd5e1",
                            borderRadius: "4px",
                            marginBottom: "8px",
                            fontSize: "13px",
                            boxSizing: "border-box",
                        }}
                    />
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <button disabled={busy} onClick={() => handleAction("APPROVE")} style={btnStyle("#1e5631", "#ffffff")}>
                            Approve Draft
                        </button>
                        {!editing ? (
                            <button disabled={busy} onClick={() => setEditing(true)} style={btnStyle("#ffffff", "#1f477a", "#9bb5d6")}>
                                Edit &amp; Approve
                            </button>
                        ) : (
                            <button disabled={busy} onClick={() => handleAction("EDIT")} style={btnStyle("#1f477a", "#ffffff")}>
                                Save Edited Reply
                            </button>
                        )}
                        <button disabled={busy} onClick={() => handleAction("REJECT")} style={btnStyle("#ffffff", "#8a1c17", "#dfb0ad")}>
                            Reject
                        </button>
                    </div>
                </div>
            )}
        </article>
    );
}

function btnStyle(bg: string, color: string, border = bg) {
    return {
        backgroundColor: bg,
        color,
        border: `1px solid ${border}`,
        borderRadius: "4px",
        padding: "6px 12px",
        fontSize: "13px",
        fontWeight: 600,
        cursor: "pointer",
    };
}