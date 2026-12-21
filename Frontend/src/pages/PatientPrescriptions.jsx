import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import { Download, FileText, Plus, RefreshCw } from "lucide-react";
import { downloadPrescriptionPdf } from "../prescriptionPdf";
import { fmtDate, fmtDateOnly, todayInputValue } from "../utils";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import Skeleton from "../components/Skeleton";

const EMPTY = { doctorName: "", prescribedOn: "", medicines: "", notes: "" };
const TABS = [
  ["all", "All"],
  ["doctor", "From doctors here"],
  ["patient", "Added by me"],
];

export default function PatientPrescriptions() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [tab, setTab] = useState("all");

  const [showForm, setShowForm] = useState(searchParams.get("add") === "1");
  const [form, setForm] = useState({ ...EMPTY, prescribedOn: todayInputValue() });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/prescriptions");
      setPrescriptions(res.data);
    } catch (err) {
      setError(errorMessage(err, "Error fetching prescriptions"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const openForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY, prescribedOn: todayInputValue() });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY, prescribedOn: todayInputValue() });
    if (searchParams.get("add")) setSearchParams({}, { replace: true });
  };

  const edit = (p) => {
    setEditingId(p._id);
    setForm({
      doctorName: p.doctorName === "Not specified" ? "" : p.doctorName,
      prescribedOn: (p.prescribedOn || p.createdAt).slice(0, 10),
      medicines: p.medicines,
      notes: p.notes || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
    window.scrollTo?.({ top: 0 });
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.medicines.trim()) return setError("Please enter the medicines");
    if (!form.prescribedOn) return setError("Please choose the date of the prescription");

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/prescriptions/mine/${editingId}`, form);
        setSuccess("Prescription updated.");
      } else {
        await api.post("/prescriptions/mine", form);
        setSuccess("Prescription added.");
      }
      closeForm();
      load();
    } catch (err) {
      setError(errorMessage(err, "Could not save the prescription"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this prescription?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/prescriptions/mine/${id}`);
      setSuccess("Prescription deleted.");
      if (editingId === id) closeForm();
      load();
    } catch (err) {
      setError(errorMessage(err, "Could not delete the prescription"));
    }
  };

  const downloadPdf = async (p) => {
    setError("");
    try {
      await downloadPrescriptionPdf({
        doctorName: p.doctorName,
        patientName: sessionStorage.getItem("name") || "",
        patientEmail: sessionStorage.getItem("email") || "",
        dateText: p.prescribedOn ? fmtDateOnly(p.prescribedOn) : fmtDate(p.createdAt),
        medicines: p.medicines,
        notes: p.notes,
        byPatient: p.source === "patient",
      });
    } catch {
      setError("Could not create the PDF. Please try again.");
    }
  };

  const shown = tab === "all" ? prescriptions : prescriptions.filter((p) => (p.source || "doctor") === tab);

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h1 className="text-3xl">My prescriptions</h1>
        <div className="flex gap-2">
          <button onClick={load} className="btn-quiet" aria-label="Refresh">
            <RefreshCw size={18} /> <span className="hidden sm:inline">Refresh</span>
          </button>
          {!showForm && (
            <button onClick={openForm} className="btn-primary">
              <Plus size={18} /> Add previous prescription
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <section className="card !p-5 sm:!p-6 mb-6">
          <h2 className="text-2xl mb-1">{editingId ? "Edit prescription" : "Add a previous prescription"}</h2>
          <p className="text-sm text-ink/60 mb-5">
            Keep your old prescriptions here, from any doctor. Only you can see the ones you add.
          </p>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Doctor's name (optional)"
                maxLength={100}
                className="input"
                value={form.doctorName}
                onChange={update("doctorName")}
              />
              <input
                type="date"
                aria-label="Prescription date"
                className="input"
                value={form.prescribedOn}
                max={todayInputValue()}
                onChange={update("prescribedOn")}
              />
            </div>
            <textarea
              placeholder="Medicines and dosage, e.g. Paracetamol 500mg - twice a day for 3 days"
              rows={4}
              maxLength={2000}
              className="input"
              value={form.medicines}
              onChange={update("medicines")}
            />
            <textarea
              placeholder="Notes (optional): what it was for, advice, follow-up..."
              rows={2}
              maxLength={2000}
              className="input"
              value={form.notes}
              onChange={update("notes")}
            />
            <div className="flex flex-wrap gap-3">
              <button disabled={saving} className="btn-primary">
                {saving ? "Saving..." : editingId ? "Update" : "Save prescription"}
              </button>
              <button type="button" onClick={closeForm} className="btn-quiet">Cancel</button>
            </div>
          </form>
        </section>
      )}

      <div className="space-y-3 mb-4">
        <Alert>{error}</Alert>
        <Alert kind="success">{success}</Alert>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={tab === key ? "chip-active" : "chip"}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <Skeleton />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={tab === "patient" ? "You haven't added any previous prescriptions" : "No prescriptions yet"}
          hint="Add an old prescription so all your medicines are in one place."
        >
          {!showForm && (
            <button onClick={openForm} className="btn-quiet"><Plus size={18} /> Add previous prescription</button>
          )}
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {shown.map((p) => {
            const mine = p.source === "patient";
            return (
              <div key={p._id} className="card">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-medium text-lg">{mine ? p.doctorName : `Dr. ${p.doctorName}`}</p>
                    {mine && (
                      <span className="inline-block mt-1 text-xs bg-brand-soft text-brand-dark px-2 py-0.5 rounded-full">
                        Added by you
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink/60">
                    {p.prescribedOn ? fmtDateOnly(p.prescribedOn) : fmtDate(p.createdAt)}
                  </p>
                </div>
                <div className="mt-3">
                  <p className="text-sm text-ink/60">Medicines</p>
                  <p className="whitespace-pre-line break-words">{p.medicines}</p>
                </div>
                {p.notes && (
                  <div className="mt-3">
                    <p className="text-sm text-ink/60">Notes</p>
                    <p className="whitespace-pre-line break-words">{p.notes}</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <button onClick={() => downloadPdf(p)} className="btn-quiet btn-sm">
                    <Download size={16} /> Download PDF
                  </button>
                  {mine && (
                    <>
                      <button onClick={() => edit(p)} className="btn-quiet btn-sm">Edit</button>
                      <button onClick={() => remove(p._id)} className="btn-danger btn-sm">Delete</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
