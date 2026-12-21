const STYLES = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-brand-soft text-brand-dark",
  completed: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-ink/10 text-ink/60",
};

export default function StatusBadge({ status }) {
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${STYLES[status] || "bg-ink/10"}`}>
      {status}
    </span>
  );
}
