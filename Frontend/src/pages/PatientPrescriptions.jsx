import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { errorMessage } from "../api";
import { fmtDate, fmtDateOnly, todayInputValue } from "../utils";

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

  const shown = tab === "all" ? prescriptions : prescriptions.filter((p) => (p.source || "doctor") === tab);
  const input = "w-full border p-3 rounded focus:ring-2 focus:ring-blue-400 outline-none";

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <h2 className="text-2xl md:text-3xl font-bold">My Prescriptions</h2>
        <div className="flex gap-2">
          <button onClick={load} className="bg-gray-200 px-4 py-2 rounded hover:bg-gray-300 transition">
            Refresh
          </button>
          {!showForm && (
            <button onClick={openForm} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition">
              + Add Previous Prescription
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <div className="bg-white p-5 sm:p-8 rounded-xl shadow mb-6">
          <h3 className="text-xl font-bold mb-1">{editingId ? "Edit Prescription" : "Add a Previous Prescription"}</h3>
          <p className="text-sm text-gray-500 mb-5">
            Keep your old prescriptions here, from any doctor. Only you can see the ones you add.
          </p>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Doctor's name (optional)"
                maxLength={100}
                className={input}
                value={form.doctorName}
                onChange={update("doctorName")}
              />
              <input
                type="date"
                aria-label="Prescription date"
                className={input}
                value={form.prescribedOn}
                max={todayInputValue()}
                onChange={update("prescribedOn")}
              />
            </div>
            <textarea
              placeholder="Medicines and dosage, e.g. Paracetamol 500mg - twice a day for 3 days"
              rows={4}
              maxLength={2000}
              className={input}
              value={form.medicines}
              onChange={update("medicines")}
            />
            <textarea
              placeholder="Notes (optional): what it was for, advice, follow-up..."
              rows={2}
              maxLength={2000}
              className={input}
              value={form.notes}
              onChange={update("notes")}
            />
            <div className="flex gap-3">
              <button disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded disabled:bg-gray-400">
                {saving ? "Saving..." : editingId ? "Update" : "Save Prescription"}
              </button>
              <button type="button" onClick={closeForm} className="bg-gray-200 px-6 py-2 rounded">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</div>}
      {success && <div className="bg-green-100 text-green-700 p-3 rounded mb-4">{success}</div>}

      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3 py-1 rounded-full text-sm ${tab === key ? "bg-[#0A0E27] text-white" : "bg-white border"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading prescriptions...</p>
      ) : shown.length === 0 ? (
        <div className="bg-white p-6 rounded shadow text-gray-500">
          {tab === "patient"
            ? "You haven't added any previous prescriptions yet."
            : "No prescriptions yet."}
        </div>
      ) : (
        shown.map((p) => {
          const mine = p.source === "patient";
          return (
            <div key={p._id} className="bg-white border p-4 sm:p-6 mb-4 rounded-xl shadow hover:shadow-lg transition">
              <div className="flex flex-wrap justify-between gap-2 mb-2">
                <div>
                  <p className="font-semibold text-lg">{mine ? p.doctorName : `Dr. ${p.doctorName}`}</p>
                  {mine && (
                    <span className="inline-block mt-1 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-full">
                      Added by you
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  {p.prescribedOn ? fmtDateOnly(p.prescribedOn) : fmtDate(p.createdAt)}
                </p>
              </div>
              <div className="mt-3">
                <p className="font-semibold">Medicines:</p>
                <p className="text-gray-700 whitespace-pre-line break-words">{p.medicines}</p>
              </div>
              {p.notes && (
                <div className="mt-3">
                  <p className="font-semibold">Notes:</p>
                  <p className="text-gray-700 whitespace-pre-line break-words">{p.notes}</p>
                </div>
              )}
              {mine && (
                <div className="mt-4 flex gap-3">
                  <button onClick={() => edit(p)} className="bg-yellow-500 text-white px-3 py-1 rounded">Edit</button>
                  <button onClick={() => remove(p._id)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
