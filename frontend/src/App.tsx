import { useCallback, useEffect, useState } from "react";
import { fetchStats, fetchTickets, reviewTicket, StatsSummary, Ticket } from "./api";
import { Approvals } from "./pages/Approvals";
import { Inbox } from "./pages/Inbox";
import { Stats } from "./pages/Stats";

type Tab = "inbox" | "approvals" | "stats";

export function App() {
    const [tab, setTab] = useState<Tab>("inbox");
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [stats, setStats] = useState<StatsSummary | null>(null);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        try {
            setError(null);
            const [t, s] = await Promise.all([fetchTickets(), fetchStats()]);
            setTickets(t);
            setStats(s);
        } catch {
            setError("Backend not reachable on http://localhost:8000");
        }
    }, []);

    useEffect(() => {
        refresh();
    }, [refresh]);

    const handleReview = async (
        ticketId: number,
        decision: "APPROVE" | "EDIT" | "REJECT",
        editedReply?: string,
        note?: string
    ) => {
        await reviewTicket(ticketId, { decision, edited_reply: editedReply, reviewer_note: note });
        await refresh();
    };

    const pendingCount = tickets.filter((t) => t.status === "PENDING_APPROVAL").length;

    return (
        <div style={{ minHeight: "100vh", backgroundColor: "#f4f5f7", color: "#14181f", fontFamily: "Georgia, 'Times New Roman', serif" }}>
            <header style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #d6d9df" }}>
                <div
                    style={{
                        maxWidth: "920px",
                        margin: "0 auto",
                        padding: "16px 20px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "16px",
                        flexWrap: "wrap",
                    }}
                >
                    <div>
                        <h1 style={{ margin: 0, fontSize: "22px", letterSpacing: "-0.01em" }}>TraceOps</h1>
                        <div style={{ fontSize: "13px", color: "#5c6470", fontFamily: "system-ui, sans-serif" }}>
                            Support Triage with Policy Citations &amp; Human-in-the-Loop Guardrails
                        </div>
                    </div>

                    <nav style={{ display: "flex", gap: "8px", fontFamily: "system-ui, sans-serif" }}>
                        <NavButton active={tab === "inbox"} onClick={() => setTab("inbox")} label="Inbox" />
                        <NavButton active={tab === "approvals"} onClick={() => setTab("approvals")} label={`Approvals (${pendingCount})`} />
                        <NavButton active={tab === "stats"} onClick={() => setTab("stats")} label="Metrics" />
                    </nav>
                </div>
            </header>

            <main style={{ maxWidth: "920px", margin: "0 auto", padding: "24px 20px", fontFamily: "system-ui, sans-serif" }}>
                {error && (
                    <div style={{ backgroundColor: "#fdf0ef", border: "1px solid #e8b9b6", color: "#8a1c17", padding: "10px 14px", borderRadius: "4px", marginBottom: "16px" }}>
                        {error}
                    </div>
                )}
                {tab === "inbox" && <Inbox tickets={tickets} onCreated={refresh} />}
                {tab === "approvals" && <Approvals tickets={tickets} onReview={handleReview} />}
                {tab === "stats" && <Stats stats={stats} />}
            </main>
        </div>
    );
}

function NavButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
    return (
        <button
            onClick={onClick}
            style={{
                padding: "7px 12px",
                borderRadius: "4px",
                border: active ? "1px solid #14181f" : "1px solid #d6d9df",
                backgroundColor: active ? "#14181f" : "#ffffff",
                color: active ? "#ffffff" : "#14181f",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
            }}
        >
            {label}
        </button>
    );
}