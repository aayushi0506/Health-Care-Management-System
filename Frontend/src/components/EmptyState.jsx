export default function EmptyState({ icon: Icon, title, hint, children }) {
  return (
    <div className="card text-center py-10">
      {Icon && (
        <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-brand-soft text-brand flex items-center justify-center">
          <Icon size={22} />
        </div>
      )}
      <p className="font-medium">{title}</p>
      {hint && <p className="text-sm text-ink/60 mt-1 max-w-md mx-auto">{hint}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
