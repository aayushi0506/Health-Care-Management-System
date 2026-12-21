import { useEffect, useState } from "react";
import { Pill } from "lucide-react";
import api, { errorMessage } from "../api";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import Skeleton from "../components/Skeleton";

const STATUS = {
  in_stock: { label: "In stock", cls: "bg-emerald-100 text-emerald-900" },
  low_stock: { label: "Low stock", cls: "bg-amber-100 text-amber-900" },
  out_of_stock: { label: "Out of stock", cls: "bg-alert/10 text-alert" },
};

const empty = { name: "", genericName: "", category: "", stock: "", requiresPrescription: false };

// Patients: search availability. Doctors: also manage the inventory.
export default function Medicines({ role }) {
  const isDoctor = role === "doctor";
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [reload, setReload] = useState(0);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Search as you type (waits 300ms after the last keystroke)
  useEffect(() => {
    const t = setTimeout(() => {
      api
        .get("/medicines", { params: { q } })
        .then((res) => {
          setItems(res.data);
          setError("");
        })
        .catch((err) => setError(errorMessage(err, "Error loading medicines")))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [q, reload]);

  const refresh = () => setReload((n) => n + 1);
  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setSaving(true);
    const body = { ...form, stock: form.stock === "" ? NaN : Number(form.stock) };
    try {
      if (editingId) await api.put(`/medicines/${editingId}`, body);
      else await api.post("/medicines", body);
      setForm(empty);
      setEditingId(null);
      refresh();
    } catch (err) {
      setError(errorMessage(err, "Error saving medicine"));
    } finally {
      setSaving(false);
    }
  };

  const edit = (m) => {
    setEditingId(m._id);
    setForm({
      name: m.name,
      genericName: m.genericName || "",
      category: m.category || "",
      stock: String(m.stock),
      requiresPrescription: m.requiresPrescription,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this medicine?")) return;
    try {
      await api.delete(`/medicines/${id}`);
      refresh();
    } catch (err) {
      setError(errorMessage(err, "Error deleting medicine"));
    }
  };

  const loadSamples = async () => {
    setError("");
    try {
      const res = await api.post("/medicines/sample");
      setInfo(`Added ${res.data.added} sample medicines.`);
      refresh();
    } catch (err) {
      setError(errorMessage(err, "Could not load sample medicines"));
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <h1 className="text-3xl">{isDoctor ? "Medicine inventory" : "Find medicines"}</h1>

      {isDoctor && (
        <section className="card !p-5 sm:!p-6">
          <h2 className="text-2xl mb-4">{editingId ? "Edit medicine" : "Add medicine"}</h2>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Name (e.g. Paracetamol 500mg)" className="input" value={form.name} onChange={update("name")} required />
            <input placeholder="Generic name" className="input" value={form.genericName} onChange={update("genericName")} />
            <input placeholder="Category (e.g. Antibiotic)" className="input" value={form.category} onChange={update("category")} />
            <input type="number" min="0" step="1" placeholder="Stock quantity" className="input" value={form.stock} onChange={update("stock")} required />
            <label className="flex items-center gap-2 min-h-[44px]">
              <input
                type="checkbox"
                className="w-5 h-5 accent-[#0E7C7B]"
                checked={form.requiresPrescription}
                onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })}
              />
              Requires prescription
            </label>
            <div className="flex flex-wrap gap-3 md:col-span-2">
              <button disabled={saving} className="btn-primary">
                {saving ? "Saving..." : editingId ? "Update medicine" : "Add medicine"}
              </button>
              {editingId && (
                <button type="button" className="btn-quiet" onClick={() => { setEditingId(null); setForm(empty); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <input
        type="search"
        placeholder="Search by medicine name, generic name or category"
        className="input !py-3"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      <div className="space-y-3">
        <Alert>{error}</Alert>
        <Alert kind="success">{info}</Alert>
      </div>

      {loading ? (
        <Skeleton />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Pill}
          title={q ? `No medicine found for “${q}”` : "No medicines in the inventory yet"}
          hint={q ? "Check the spelling or try the generic name." : undefined}
        >
          {isDoctor && !q && (
            <button onClick={loadSamples} className="btn-primary">Load sample medicines</button>
          )}
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map((m) => (
            <div key={m._id} className="card">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-medium text-lg leading-snug">{m.name}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${STATUS[m.status].cls}`}>
                  {STATUS[m.status].label}
                </span>
              </div>
              {m.genericName && <p className="text-ink/60 text-sm">{m.genericName}</p>}
              <div className="flex flex-wrap gap-2 mt-3 text-xs">
                {m.category && <span className="bg-ink/5 px-2 py-1 rounded">{m.category}</span>}
                <span className={`px-2 py-1 rounded ${m.requiresPrescription ? "bg-brand-soft text-brand-dark" : "bg-ink/5"}`}>
                  {m.requiresPrescription ? "Prescription required" : "Over the counter"}
                </span>
              </div>
              {isDoctor && (
                <>
                  <p className="mt-3 text-sm"><span className="text-ink/60">Stock:</span> {m.stock}</p>
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => edit(m)} className="btn-quiet btn-sm">Edit</button>
                    <button onClick={() => remove(m._id)} className="btn-danger btn-sm">Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {!isDoctor && (
        <p className="text-sm text-ink/60">
          Availability is updated by the hospital pharmacy team. Please confirm at the counter before visiting.
        </p>
      )}
    </div>
  );
}
