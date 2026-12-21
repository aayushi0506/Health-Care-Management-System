import { useCallback, useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import api, { errorMessage } from "../api";
import { fmtDate } from "../utils";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";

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

  return (
    <div className="space-y-10 max-w-4xl">
      {isDoctor && (
        <section className="card !p-5 sm:!p-6">
          <h2 className="text-2xl mb-5">{editingId ? "Edit medical record" : "Add medical record"}</h2>
          <form onSubmit={submit} className="space-y-4">
            <Alert>{error}</Alert>
            <input
              type="email"
              placeholder="Patient email"
              className="input"
              value={form.patientEmail}
              onChange={update("patientEmail")}
              required
              disabled={!!editingId}
            />
            <input placeholder="Diagnosis" className="input" value={form.diagnosis} onChange={update("diagnosis")} required />
            <textarea placeholder="Treatment" rows={3} className="input" value={form.treatment} onChange={update("treatment")} />
            <textarea placeholder="Notes" rows={2} className="input" value={form.notes} onChange={update("notes")} />
            <div className="flex flex-wrap gap-3">
              <button disabled={saving} className="btn-primary">
                {saving ? "Saving..." : editingId ? "Update record" : "Add record"}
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

      {!isDoctor && <Alert>{error}</Alert>}

      <section>
        <h2 className="text-2xl mb-4">{isDoctor ? "Records I created" : "My medical records"}</h2>
        {records.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No medical records yet"
            hint={isDoctor ? "Records you add for patients will be listed here." : "Your doctors will add records after your visits."}
          />
        ) : (
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r._id} className="card">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-display text-lg">{r.diagnosis}</p>
                  <p className="text-sm text-ink/60">{fmtDate(r.createdAt)}</p>
                </div>
                <p className="mt-2">
                  {isDoctor ? (
                    <><span className="text-ink/60">Patient:</span> {r.patientName} ({r.patientEmail})</>
                  ) : (
                    <><span className="text-ink/60">Doctor:</span> Dr. {r.doctorName}</>
                  )}
                </p>
                {r.treatment && <p className="whitespace-pre-line"><span className="text-ink/60">Treatment:</span> {r.treatment}</p>}
                {r.notes && <p className="whitespace-pre-line"><span className="text-ink/60">Notes:</span> {r.notes}</p>}
                {isDoctor && (
                  <div className="mt-3 flex gap-2">
                    <button onClick={() => edit(r)} className="btn-quiet btn-sm">Edit</button>
                    <button onClick={() => remove(r._id)} className="btn-danger btn-sm">Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
