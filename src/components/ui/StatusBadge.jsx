


const statusConfig = {
  planned: { label: "Planned", tone: "neutral" },
  in_progress: { label: "In progress", tone: "primary" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "neutral" },

  draft: { label: "Draft", tone: "neutral" },
  issued: { label: "Issued", tone: "primary" },
  partially_paid: { label: "Partially paid", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  overdue: { label: "Overdue", tone: "danger" },
  void: { label: "Void", tone: "neutral" },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] ?? {
    label: "Unknown",
    tone: "neutral",
  };

  return (
    <span className={`status-badge status-badge--${config.tone}`}>
      {config.label}
    </span>
  );
}