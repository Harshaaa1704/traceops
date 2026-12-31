import { StatsSummary } from "../api";

interface Props {
    stats: StatsSummary | null;
}

export function Stats({ stats }: Props) {
    if (!stats) return <div>Loading metrics...</div>;

    const cards = [
        { label: "Total Tickets", value: stats.total_tickets },
        { label: "Auto-Drafted", value: stats.auto_drafted },
        { label: "Pending Approval", value: stats.pending_approval },
        { label: "Approved / Edited", value: stats.approved_or_edited },
        { label: "Escalation Rate", value: `${stats.escalation_rate}%` },
        { label: "Avg Confidence", value: `${stats.avg_confidence}%` },
    ];

    return (
        <section>
            <h2 style={{ margin: "0 0 12px", fontSize: "16px" }}>Triage &amp; Guardrail Metrics</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                {cards.map((c) => (
                    <div
                        key={c.label}
                        style={{
                            backgroundColor: "#ffffff",
                            border: "1px solid #d6d9df",
                            borderRadius: "6px",
                            padding: "16px",
                        }}
                    >
                        <div style={{ fontSize: "12px", color: "#5c6470", textTransform: "uppercase" }}>{c.label}</div>
                        <div style={{ fontSize: "26px", fontWeight: 700, color: "#14181f", marginTop: "6px" }}>{c.value}</div>
                    </div>
                ))}
            </div>
        </section>
    );
}