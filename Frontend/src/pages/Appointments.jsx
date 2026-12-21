import { useCallback, useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import api, { errorMessage } from "../api";
import { fmtDateTime, localInputValue } from "../utils";
import { SPECIALIZATIONS } from "../specializations";
import StatusBadge from "../components/StatusBadge";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import Skeleton from "../components/Skeleton";

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];

// Doctors: manage appointments. Patients: book and cancel.
export default function Appointments({ role }) {
  const isDoctor = role === "doctor";
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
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
    } finally {
      setLoading(false);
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

  return (
    <div className="space-y-8 max-w-4xl">
      {!isDoctor && (
        <section className="card !p-5 sm:!p-6">
          <h2 className="text-2xl mb-1">Book an appointment</h2>
          <p className="text-sm text-ink/60 mb-5">Pick the kind of doctor you need, then choose a time.</p>
          <form onSubmit={book} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <select className="input" value={specialization} onChange={pickSpecialization} aria-label="Specialization">
                <option value="">All specializations</option>
                {specOptions.map((sp) => (
                  <option key={sp} value={sp}>{sp} ({specCounts.get(sp)})</option>
                ))}
              </select>
              <select className="input" value={form.doctorId} onChange={update("doctorId")} aria-label="Doctor">
                <option value="">{specialization ? `Select a ${specialization}` : "Select a doctor"}</option>
                {visibleDoctors.map((d) => (
                  <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>
            <input
              type="datetime-local"
              className="input"
              aria-label="Date and time"
              value={form.date}
              min={localInputValue(new Date(Date.now() + 10 * 60 * 1000))}
              onChange={update("date")}
            />
            <textarea placeholder="Reason for visit" rows={3} className="input" value={form.reason} onChange={update("reason")} />
            <button disabled={saving} className="btn-primary w-full sm:w-auto">
              {saving ? "Booking..." : "Request appointment"}
            </button>
          </form>
          {doctors.length === 0 && <p className="text-sm text-ink/60 mt-3">No doctors are registered yet.</p>}
        </section>
      )}

      <Alert>{error}</Alert>
      <Alert kind="success">{success}</Alert>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-2xl">{isDoctor ? "Appointments" : "My appointments"}</h2>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={filter === f ? "chip-active" : "chip"}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Skeleton />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No appointments to show"
            hint={filter === "all" ? (isDoctor ? "Requests from patients will appear here." : "Request your first appointment above.") : `Nothing is ${filter} right now.`}
          />
        ) : (
          <div className="space-y-3">
            {shown.map((a) => (
              <div key={a._id} className="card">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <p className="font-display text-lg">{fmtDateTime(a.date)}</p>
                  <StatusBadge status={a.status} />
                </div>
                <p className="mt-2">
                  {isDoctor ? (
                    <><span className="text-ink/60">Patient:</span> {a.patientName} ({a.patientEmail})</>
                  ) : (
                    <><span className="text-ink/60">Doctor:</span> Dr. {a.doctorName}</>
                  )}
                </p>
                <p><span className="text-ink/60">Reason:</span> {a.reason}</p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {isDoctor && a.status === "pending" && (
                    <button onClick={() => setStatus(a._id, "confirmed")} className="btn-primary btn-sm">Confirm</button>
                  )}
                  {isDoctor && a.status === "confirmed" && (
                    <button onClick={() => setStatus(a._id, "completed")} className="btn-primary btn-sm">Mark completed</button>
                  )}
                  {(a.status === "pending" || a.status === "confirmed") && (
                    <button
                      onClick={() => window.confirm("Cancel this appointment?") && setStatus(a._id, "cancelled")}
                      className="btn-danger btn-sm"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
