interface Props {
    status: string;
}

const STYLES: Record<string, { bg: string; border: string; text: string }> = {
    AUTO_DRAFTED: { bg: "#eef6f0", border: "#b7d7c0", text: "#1e5631" },
    APPROVED: { bg: "#eef6f0", border: "#b7d7c0", text: "#1e5631" },
    EDITED: { bg: "#eef3fa", border: "#bfd0e8", text: "#1f477a" },
    PENDING_APPROVAL: { bg: "#fcf4e6", border: "#e6c993", text: "#7c4d00" },
    REJECTED: { bg: "#fdf0ef", border: "#e8b9b6", text: "#8a1c17" },
};

export function StatusBadge({ status }: Props) {
    const style = STYLES[status] ?? { bg: "#f3f4f6", border: "#d1d5db", text: "#374151" };
    return (
        <span
            style={{
                display: "inline-block",
                padding: "2px 8px",
                fontSize: "12px",
                fontWeight: 600,
                borderRadius: "4px",
                backgroundColor: style.bg,
                border: `1px solid ${style.border}`,
                color: style.text,
                letterSpacing: "0.02em",
            }}
        >
            {status.replace("_", " ")}
        </span>
    );
}