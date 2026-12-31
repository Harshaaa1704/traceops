import { Ticket } from "../api";
import { TicketCard } from "../components/TicketCard";

interface Props {
    tickets: Ticket[];
    onReview: (ticketId: number, decision: "APPROVE" | "EDIT" | "REJECT", editedReply?: string, note?: string) => Promise<void>;
}

export function Approvals({ tickets, onReview }: Props) {
    const pending = tickets.filter((t) => t.status === "PENDING_APPROVAL");

    return (
        <section>
            <h2 style={{ margin: "0 0 12px", fontSize: "16px" }}>Manager Approval Queue ({pending.length})</h2>
            {pending.length === 0 ? (
                <div
                    style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #d6d9df",
                        borderRadius: "6px",
                        padding: "20px",
                        color: "#4b5563",
                    }}
                >
                    No tickets waiting for approval.
                </div>
            ) : (
                pending.map((t) => <TicketCard key={t.id} ticket={t} showReviewActions onReview={onReview} />)
            )}
        </section>
    );
}