const statusConfig = {
  OK: { color: "bg-success", label: "OK" },
  Faible: { color: "bg-warning", label: "Faible" },
  Critique: { color: "bg-danger", label: "Critique" },
  "En ligne": { color: "bg-success", label: "En ligne" },
  "Hors ligne": { color: "bg-danger", label: "Hors ligne" },
};

export default function StatusDot({ status, showLabel = true }) {
  const config = statusConfig[status] || { color: "bg-ink-muted", label: status };

  return (
    <div className="flex items-center gap-1.5">
      <span className={`inline-block w-2 h-2 rounded-full ${config.color}`} />
      {showLabel && <span className="text-xs text-ink-muted">{config.label}</span>}
    </div>
  );
}