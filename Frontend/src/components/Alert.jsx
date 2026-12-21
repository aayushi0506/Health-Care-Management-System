const KINDS = {
  error: "bg-alert/10 text-alert border-alert/30",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export default function Alert({ kind = "error", children }) {
  if (!children) return null;
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`border rounded-lg px-4 py-3 text-sm ${KINDS[kind]}`}>
      {children}
    </div>
  );
}
