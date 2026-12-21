export default function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="card flex items-center gap-4">
      {Icon && (
        <div className="shrink-0 w-11 h-11 rounded-lg bg-brand-soft text-brand flex items-center justify-center">
          <Icon size={22} />
        </div>
      )}
      <div>
        <p className="text-sm text-ink/60">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}
