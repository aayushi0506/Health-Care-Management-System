import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";

const STATUS = {
  in_stock: { label: "In stock", cls: "bg-green-100 text-green-800" },
  low_stock: { label: "Low stock", cls: "bg-yellow-100 text-yellow-800" },
  out_of_stock: { label: "Out of stock", cls: "bg-red-100 text-red-700" },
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

  const input = "w-full border p-3 rounded focus:ring-2 focus:ring-blue-400 outline-none";

  return (
    <div className="space-y-8">
      <h2 className="text-2xl md:text-3xl font-bold">{isDoctor ? "Medicine Inventory" : "Find Medicines"}</h2>

      {isDoctor && (
        <div className="bg-white p-5 sm:p-8 rounded-xl shadow">
          <h3 className="text-xl font-bold mb-4">{editingId ? "Edit Medicine" : "Add Medicine"}</h3>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input placeholder="Name (e.g. Paracetamol 500mg)" className={input} value={form.name} onChange={update("name")} required />
            <input placeholder="Generic name" className={input} value={form.genericName} onChange={update("genericName")} />
            <input placeholder="Category (e.g. Antibiotic)" className={input} value={form.category} onChange={update("category")} />
            <input type="number" min="0" step="1" placeholder="Stock quantity" className={input} value={form.stock} onChange={update("stock")} required />
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.requiresPrescription}
                onChange={(e) => setForm({ ...form, requiresPrescription: e.target.checked })}
              />
              Requires prescription
            </label>
            <div className="flex gap-3 md:col-span-2">
              <button disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded disabled:bg-gray-400">
                {editingId ? "Update Medicine" : "Add Medicine"}
              </button>
              {editingId && (
                <button type="button" className="bg-gray-200 px-6 py-2 rounded" onClick={() => { setEditingId(null); setForm(empty); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      <input
        type="search"
        placeholder="Search by medicine name, generic name or category..."
        className="w-full border p-4 rounded-xl shadow focus:ring-2 focus:ring-blue-400 outline-none"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {error && <div className="bg-red-100 text-red-600 p-3 rounded">{error}</div>}
      {info && <div className="bg-green-100 text-green-700 p-3 rounded">{info}</div>}

      {loading ? (
        <p>Loading medicines...</p>
      ) : items.length === 0 ? (
        <div className="bg-white p-6 rounded shadow text-gray-500 space-y-3">
          <p>{q ? `No medicine found for “${q}”.` : "No medicines in the inventory yet."}</p>
          {isDoctor && !q && (
            <button onClick={loadSamples} className="bg-[#0A0E27] text-white px-4 py-2 rounded">
              Load sample medicines
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((m) => (
            <div key={m._id} className="bg-white border rounded-xl shadow p-5">
              <div className="flex justify-between items-start gap-2">
                <h4 className="font-semibold text-lg">{m.name}</h4>
                <span className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${STATUS[m.status].cls}`}>
                  {STATUS[m.status].label}
                </span>
              </div>
              {m.genericName && <p className="text-gray-600 text-sm">{m.genericName}</p>}
              <div className="flex flex-wrap gap-2 mt-3 text-xs">
                {m.category && <span className="bg-gray-100 px-2 py-1 rounded">{m.category}</span>}
                <span className={`px-2 py-1 rounded ${m.requiresPrescription ? "bg-purple-100 text-purple-800" : "bg-gray-100"}`}>
                  {m.requiresPrescription ? "Prescription required" : "Over the counter"}
                </span>
              </div>
              {isDoctor && (
                <>
                  <p className="mt-3 text-sm"><strong>Stock:</strong> {m.stock}</p>
                  <div className="mt-3 space-x-3">
                    <button onClick={() => edit(m)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                    <button onClick={() => remove(m._id)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {!isDoctor && (
        <p className="text-sm text-gray-500">
          Availability is updated by the hospital pharmacy team. Please confirm at the counter before visiting.
        </p>
      )}
    </div>
  );
}
