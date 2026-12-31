import { FormEvent, useState } from "react";
import { createTicket, Ticket } from "../api";
import { TicketCard } from "../components/TicketCard";

interface Props {
    tickets: Ticket[];
    onCreated: () => Promise<void>;
}

export function Inbox({ tickets, onCreated }: Props) {
    const [email, setEmail] = useState("customer@example.com");
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [amount, setAmount] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!subject.trim() || !body.trim()) return;
        setSubmitting(true);
        try {
            await createTicket({
                idempotency_key: `key-${Date.now()}`,
                customer_email: email.trim(),
                subject: subject.trim(),
                body: body.trim(),
                claimed_amount_inr: amount.trim() ? Number(amount) : null,
            });
            setSubject("");
            setBody("");
            setAmount("");
            await onCreated();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section>
            <form
                onSubmit={handleSubmit}
                style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #d6d9df",
                    borderRadius: "6px",
                    padding: "16px",
                    marginBottom: "20px",
                }}
            >
                <h2 style={{ margin: "0 0 12px", fontSize: "16px" }}>Simulate Incoming Ticket</h2>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 140px", gap: "10px", marginBottom: "10px" }}>
                    <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Customer email" required style={inputStyle} />
                    <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" required style={inputStyle} />
                    <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="INR amount" type="number" style={inputStyle} />
                </div>
                <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Describe the customer complaint..."
                    rows={3}
                    required
                    style={{ ...inputStyle, width: "100%", boxSizing: "border-box", marginBottom: "10px" }}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    style={{
                        backgroundColor: "#14181f",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "4px",
                        padding: "8px 14px",
                        fontWeight: 600,
                        cursor: "pointer",
                    }}
                >
                    {submitting ? "Triaging..." : "Submit & Triage"}
                </button>
            </form>

            <h2 style={{ margin: "0 0 10px", fontSize: "16px" }}>All Tickets ({tickets.length})</h2>
            {tickets.map((t) => (
                <TicketCard key={t.id} ticket={t} />
            ))}
        </section>
    );
}

const inputStyle = {
    padding: "8px 10px",
    border: "1px solid #cbd5e1",
    borderRadius: "4px",
    fontSize: "14px",
    fontFamily: "inherit",
};