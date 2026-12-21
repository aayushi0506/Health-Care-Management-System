import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { fmtDate } from "../utils";

const empty = { patientEmail: "", diagnosis: "", treatment: "", notes: "" };

// Doctors: write and manage records. Patients: read their own.
export default function Records({ role }) {
  const isDoctor = role === "doctor";
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/records");
      setRecords(res.data);
    } catch (err) {
      setError(errorMessage(err, "Error loading records"));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/records/${editingId}`, {
          diagnosis: form.diagnosis,
          treatment: form.treatment,
          notes: form.notes,
        });
      } else {
        await api.post("/records", form);
      }
      setForm(empty);
      setEditingId(null);
      load();
    } catch (err) {
      setError(errorMessage(err, "Error saving record"));
    } finally {
      setSaving(false);
    }
  };

  const edit = (r) => {
    setEditingId(r._id);
    setForm({ patientEmail: r.patientEmail, diagnosis: r.diagnosis, treatment: r.treatment || "", notes: r.notes || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await api.delete(`/records/${id}`);
      load();
    } catch (err) {
      setError(errorMessage(err, "Error deleting record"));
    }
  };

  const input = "w-full border p-3 rounded focus:ring-2 focus:ring-blue-400 outline-none";

  return (
    <div className="space-y-10">
      {isDoctor && (
        <div className="bg-white p-5 sm:p-8 rounded-xl shadow">
          <h2 className="text-2xl font-bold mb-6">{editingId ? "Edit Medical Record" : "Add Medical Record"}</h2>
          <form onSubmit={submit} className="space-y-4">
            <input
              type="email"
              placeholder="Patient Email"
              className={`${input} disabled:bg-gray-100`}
              value={form.patientEmail}
              onChange={update("patientEmail")}
              required
              disabled={!!editingId}
            />
            <input placeholder="Diagnosis" className={input} value={form.diagnosis} onChange={update("diagnosis")} required />
            <textarea placeholder="Treatment" className={input} value={form.treatment} onChange={update("treatment")} />
            <textarea placeholder="Notes" className={input} value={form.notes} onChange={update("notes")} />
            <div className="flex gap-3">
              <button disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded disabled:bg-gray-400">
                {editingId ? "Update Record" : "Add Record"}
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

      {error && <div className="bg-red-100 text-red-600 p-3 rounded">{error}</div>}

      <div>
        <h2 className="text-2xl font-bold mb-6">{isDoctor ? "Records I Created" : "My Medical Records"}</h2>
        {records.length === 0 ? (
          <div className="bg-white p-6 rounded shadow text-gray-500">No medical records yet.</div>
        ) : (
          records.map((r) => (
            <div key={r._id} className="bg-white border p-4 sm:p-6 mb-4 rounded-xl shadow">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold text-lg">{r.diagnosis}</p>
                <p className="text-sm text-gray-500">{fmtDate(r.createdAt)}</p>
              </div>
              <p className="mt-2">
                {isDoctor ? <><strong>Patient:</strong> {r.patientName} ({r.patientEmail})</> : <><strong>Doctor:</strong> Dr. {r.doctorName}</>}
              </p>
              {r.treatment && <p className="whitespace-pre-line"><strong>Treatment:</strong> {r.treatment}</p>}
              {r.notes && <p className="whitespace-pre-line"><strong>Notes:</strong> {r.notes}</p>}
              {isDoctor && (
                <div className="mt-3 space-x-3">
                  <button onClick={() => edit(r)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                  <button onClick={() => remove(r._id)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
