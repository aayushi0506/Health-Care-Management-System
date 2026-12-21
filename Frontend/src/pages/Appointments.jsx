import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import { fmtDateTime, localInputValue } from "../utils";
import { SPECIALIZATIONS } from "../specializations";

const BADGE = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-200 text-gray-600",
};

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];

// Doctors: manage appointments. Patients: book and cancel.
export default function Appointments({ role }) {
  const isDoctor = role === "doctor";
  const [items, setItems] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: "", date: "", reason: "" });
  const [specialization, setSpecialization] = useState("");
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await api.get("/appointments");
      setItems(res.data);
    } catch (err) {
      setError(errorMessage(err, "Error loading appointments"));
    }
  }, []);

  useEffect(() => {
    load();
    if (!isDoctor) {
      api.get("/users/doctors").then((res) => setDoctors(res.data)).catch(() => {});
    }
  }, [load, isDoctor]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // Only list specializations that have at least one doctor, with how many
  const specCounts = doctors.reduce((m, d) => m.set(d.specialization, (m.get(d.specialization) || 0) + 1), new Map());
  const specOptions = SPECIALIZATIONS.filter((sp) => specCounts.has(sp));
  const visibleDoctors = specialization ? doctors.filter((d) => d.specialization === specialization) : doctors;

  const pickSpecialization = (e) => {
    setSpecialization(e.target.value);
    setForm({ ...form, doctorId: "" }); // the chosen doctor may not match the new filter
  };

  const book = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.doctorId || !form.date || !form.reason.trim()) {
      return setError("Please choose a doctor, a date and time, and enter a reason");
    }
    setSaving(true);
    try {
      await api.post("/appointments", {
        doctorId: form.doctorId,
        date: new Date(form.date).toISOString(),
        reason: form.reason,
      });
      setForm({ doctorId: "", date: "", reason: "" });
      setSuccess("Appointment requested. The doctor will confirm it.");
      load();
    } catch (err) {
      setError(errorMessage(err, "Could not book the appointment"));
    } finally {
      setSaving(false);
    }
  };

  const setStatus = async (id, status) => {
    setError("");
    setSuccess("");
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      load();
    } catch (err) {
      setError(errorMessage(err, "Could not update the appointment"));
    }
  };

  const shown = filter === "all" ? items : items.filter((a) => a.status === filter);
  const input = "w-full border p-3 rounded focus:ring-2 focus:ring-blue-400 outline-none";

  return (
    <div className="space-y-8">
      {!isDoctor && (
        <div className="bg-white p-5 sm:p-8 rounded-xl shadow">
          <h2 className="text-2xl font-bold mb-6">Book an Appointment</h2>
          <form onSubmit={book} className="space-y-4">
            <select className={input} value={specialization} onChange={pickSpecialization}>
              <option value="">All specializations</option>
              {specOptions.map((sp) => (
                <option key={sp} value={sp}>{sp} ({specCounts.get(sp)})</option>
              ))}
            </select>
            <select className={input} value={form.doctorId} onChange={update("doctorId")}>
              <option value="">{specialization ? `Select a ${specialization}` : "Select a doctor"}</option>
              {visibleDoctors.map((d) => (
                <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
              ))}
            </select>
            <input
              type="datetime-local"
              className={input}
              value={form.date}
              min={localInputValue(new Date(Date.now() + 10 * 60 * 1000))}
              onChange={update("date")}
            />
            <textarea placeholder="Reason for visit" className={input} value={form.reason} onChange={update("reason")} />
            <button disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded disabled:bg-gray-400">
              {saving ? "Booking..." : "Request Appointment"}
            </button>
          </form>
          {doctors.length === 0 && (
            <p className="text-sm text-gray-500 mt-3">No doctors are registered yet.</p>
          )}
        </div>
      )}

      {error && <div className="bg-red-100 text-red-600 p-3 rounded">{error}</div>}
      {success && <div className="bg-green-100 text-green-700 p-3 rounded">{success}</div>}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl font-bold">{isDoctor ? "Appointments" : "My Appointments"}</h2>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-full text-sm capitalize ${filter === f ? "bg-[#0A0E27] text-white" : "bg-white border"}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="bg-white p-6 rounded shadow text-gray-500">No appointments to show.</div>
        ) : (
          shown.map((a) => (
            <div key={a._id} className="bg-white border p-4 sm:p-6 mb-4 rounded-xl shadow">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-semibold text-lg">{fmtDateTime(a.date)}</p>
                <span className={`px-3 py-1 rounded-full text-sm capitalize ${BADGE[a.status]}`}>{a.status}</span>
              </div>
              <p className="mt-2">
                {isDoctor ? (
                  <><strong>Patient:</strong> {a.patientName} ({a.patientEmail})</>
                ) : (
                  <><strong>Doctor:</strong> Dr. {a.doctorName}</>
                )}
              </p>
              <p><strong>Reason:</strong> {a.reason}</p>

              <div className="mt-3 space-x-3">
                {isDoctor && a.status === "pending" && (
                  <button onClick={() => setStatus(a._id, "confirmed")} className="bg-blue-600 text-white px-3 py-1 rounded">Confirm</button>
                )}
                {isDoctor && a.status === "confirmed" && (
                  <button onClick={() => setStatus(a._id, "completed")} className="bg-green-600 text-white px-3 py-1 rounded">Mark Completed</button>
                )}
                {(a.status === "pending" || a.status === "confirmed") && (
                  <button
                    onClick={() => window.confirm("Cancel this appointment?") && setStatus(a._id, "cancelled")}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
