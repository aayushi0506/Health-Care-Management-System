import { useCallback, useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { downloadPrescriptionPdf } from "../prescriptionPdf";
import api, { errorMessage } from "../api";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";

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

  const downloadPdf = async (p) => {
    try {
      await downloadPrescriptionPdf({
        doctorName: sessionStorage.getItem("name") || "",
        patientName: p.patientEmail,
        dateText: new Date(p.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
        medicines: p.medicines,
        notes: p.notes,
        byPatient: false,
      });
    } catch {
      setError("Could not create the PDF. Please try again.");
    }
  };

  return (
    <div className="space-y-10 max-w-4xl">
      <section className="card !p-5 sm:!p-6">
        <h2 className="text-2xl mb-5">{editingId ? "Edit prescription" : "Add prescription"}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Alert>{error}</Alert>
          <input
            type="email"
            placeholder="Patient email"
            value={form.patientEmail}
            onChange={update("patientEmail")}
            className="input"
            required
            disabled={!!editingId}
          />
          <textarea placeholder="Medicines and dosage" rows={4} value={form.medicines} onChange={update("medicines")} className="input" required />
          <textarea placeholder="Notes (optional)" rows={2} value={form.notes} onChange={update("notes")} className="input" />
          <div className="flex flex-wrap gap-3">
            <button disabled={saving} className="btn-primary">
              {saving ? "Saving..." : editingId ? "Update prescription" : "Add prescription"}
            </button>
            {editingId && (
              <button type="button" onClick={handleCancel} className="btn-quiet">Cancel</button>
            )}
          </div>
        </form>
      </section>

      <section>
        <h2 className="text-2xl mb-4">Prescriptions I wrote</h2>
        {prescriptions.length === 0 ? (
          <EmptyState icon={FileText} title="No prescriptions yet" hint="Prescriptions you add will be listed here." />
        ) : (
          <div className="space-y-3">
            {prescriptions.map((p) => (
              <div key={p._id} className="card">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium">{p.patientEmail}</p>
                  <p className="text-sm text-ink/60">{new Date(p.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <p className="mt-2 whitespace-pre-line break-words">{p.medicines}</p>
                {p.notes && <p className="mt-1 text-sm text-ink/60 whitespace-pre-line break-words">{p.notes}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button onClick={() => downloadPdf(p)} className="btn-quiet btn-sm"><Download size={16} /> PDF</button>
                  <button onClick={() => handleEdit(p)} className="btn-quiet btn-sm">Edit</button>
                  <button onClick={() => handleDelete(p._id)} className="btn-danger btn-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
