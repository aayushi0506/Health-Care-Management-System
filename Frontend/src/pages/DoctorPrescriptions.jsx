import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";

const empty = { patientEmail: "", medicines: "", notes: "" };

export default function DoctorPrescriptions() {
  const [form, setForm] = useState(empty);
  const [prescriptions, setPrescriptions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/prescriptions");
      setPrescriptions(res.data);
    } catch (err) {
      setError(errorMessage(err, "Error fetching prescriptions"));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/prescriptions/${editingId}`, { medicines: form.medicines, notes: form.notes });
      } else {
        await api.post("/prescriptions", form);
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(errorMessage(err, "Error saving prescription"));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (p) => {
    setEditingId(p._id);
    setForm({ patientEmail: p.patientEmail, medicines: p.medicines, notes: p.notes || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setForm(empty);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this prescription?")) return;
    try {
      await api.delete(`/prescriptions/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err, "Error deleting prescription"));
    }
  };

  return (
    <div className="space-y-10">
      <div className="bg-white p-5 sm:p-8 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-6">{editingId ? "Edit Prescription" : "Add Prescription"}</h2>

        {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Patient Email"
            value={form.patientEmail}
            onChange={update("patientEmail")}
            className="w-full border p-3 rounded disabled:bg-gray-100"
            required
            disabled={!!editingId}
          />
          <textarea placeholder="Medicines" value={form.medicines} onChange={update("medicines")} className="w-full border p-3 rounded" required />
          <textarea placeholder="Notes" value={form.notes} onChange={update("notes")} className="w-full border p-3 rounded" />

          <div className="flex gap-3">
            <button disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded disabled:bg-gray-400">
              {editingId ? "Update Prescription" : "Add Prescription"}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="bg-gray-200 px-6 py-2 rounded">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6">My Prescriptions</h2>
        {prescriptions.length === 0 ? (
          <p className="text-gray-500">No prescriptions yet.</p>
        ) : (
          prescriptions.map((p) => (
            <div key={p._id} className="bg-white border p-4 sm:p-6 mb-4 rounded shadow">
              <p><strong>Patient:</strong> {p.patientEmail}</p>
              <p className="whitespace-pre-line"><strong>Medicines:</strong> {p.medicines}</p>
              {p.notes && <p className="whitespace-pre-line"><strong>Notes:</strong> {p.notes}</p>}
              <p className="text-sm text-gray-500 mt-2">{new Date(p.createdAt).toLocaleDateString("en-IN")}</p>
              <div className="mt-3 space-x-3">
                <button onClick={() => handleEdit(p)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                <button onClick={() => handleDelete(p._id)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
