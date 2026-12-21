import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import api, { errorMessage } from "../api";
import { fmtDateTime, todayInputValue } from "../utils";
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
  const [form, setForm] = useState({ doctorId: "", reason: "" });
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState(null); // null = nothing chosen yet, [] = none that day
  const [slot, setSlot] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);
  const slotRequest = useRef(0);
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

  // Free and taken slots for the chosen doctor and day
  const loadSlots = async (doctorId, day) => {
    setSlot("");
    if (!doctorId || !day) return setSlots(null);
    const mine = ++slotRequest.current; // ignore answers that arrive after a newer choice
    setSlotsLoading(true);
    try {
      const res = await api.get(`/users/doctors/${doctorId}/slots`, { params: { date: day } });
      if (mine === slotRequest.current) setSlots(res.data.slots);
    } catch (err) {
      if (mine === slotRequest.current) {
        setSlots(null);
        setError(errorMessage(err, "Could not load time slots"));
      }
    } finally {
      if (mine === slotRequest.current) setSlotsLoading(false);
    }
  };

  const pickDoctor = (e) => {
    setForm({ ...form, doctorId: e.target.value });
    loadSlots(e.target.value, date);
  };

  const pickDate = (e) => {
    setDate(e.target.value);
    loadSlots(form.doctorId, e.target.value);
  };

  const timeLabel = (iso) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

  // Only list specializations that have at least one doctor, with how many
  const specCounts = doctors.reduce((m, d) => m.set(d.specialization, (m.get(d.specialization) || 0) + 1), new Map());
  const specOptions = SPECIALIZATIONS.filter((sp) => specCounts.has(sp));
  const visibleDoctors = specialization ? doctors.filter((d) => d.specialization === specialization) : doctors;

  const pickSpecialization = (e) => {
    setSpecialization(e.target.value);
    setForm({ ...form, doctorId: "" }); // the chosen doctor may not match the new filter
    loadSlots("", date);
  };

  const book = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!form.doctorId || !date || !slot || !form.reason.trim()) {
      return setError("Please choose a doctor, a day, a time slot, and enter a reason");
    }
    setSaving(true);
    try {
      await api.post("/appointments", {
        doctorId: form.doctorId,
        date: slot,
        reason: form.reason,
      });
      setForm({ ...form, reason: "" });
      setSuccess("Appointment requested. The doctor will confirm it.");
      load();
      loadSlots(form.doctorId, date); // the booked slot now shows as taken
    } catch (err) {
      setError(errorMessage(err, "Could not book the appointment"));
      loadSlots(form.doctorId, date); // refresh in case someone else took the slot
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
          <p className="text-sm text-ink/60 mb-5">Pick the kind of doctor you need, then choose a free time.</p>
          <form onSubmit={book} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <select className="input" value={specialization} onChange={pickSpecialization} aria-label="Specialization">
                <option value="">All specializations</option>
                {specOptions.map((sp) => (
                  <option key={sp} value={sp}>{sp} ({specCounts.get(sp)})</option>
                ))}
              </select>
              <select className="input" value={form.doctorId} onChange={pickDoctor} aria-label="Doctor">
                <option value="">{specialization ? `Select a ${specialization}` : "Select a doctor"}</option>
                {visibleDoctors.map((d) => (
                  <option key={d.id} value={d.id}>Dr. {d.name} ({d.specialization})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="appt-date" className="block text-sm text-ink/60 mb-1">Day</label>
              <input
                id="appt-date"
                type="date"
                className="input"
                value={date}
                min={todayInputValue()}
                disabled={!form.doctorId}
                onChange={pickDate}
              />
              {!form.doctorId && <p className="text-xs text-ink/50 mt-1">Choose a doctor first.</p>}
            </div>

            {form.doctorId && date && (
              <div>
                <p className="text-sm text-ink/60 mb-2">Time</p>
                {slotsLoading ? (
                  <p className="text-sm text-ink/60">Loading times...</p>
                ) : !slots ? null : slots.length === 0 ? (
                  <p className="text-sm text-ink/70">The doctor does not see patients on this day. Try another day.</p>
                ) : slots.every((x) => !x.available) ? (
                  <p className="text-sm text-ink/70">No free times left on this day. Try another day.</p>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" role="group" aria-label="Available times">
                    {slots.map((x) => (
                      <button
                        type="button"
                        key={x.start}
                        disabled={!x.available}
                        aria-pressed={slot === x.start}
                        onClick={() => setSlot(x.start)}
                        className={`rounded-lg border px-2 py-2.5 min-h-[44px] text-sm transition ${
                          slot === x.start
                            ? "bg-brand text-white border-brand"
                            : x.available
                              ? "bg-white border-ink/20 hover:bg-brand-soft"
                              : "bg-ink/5 border-transparent text-ink/30 line-through cursor-not-allowed"
                        }`}
                      >
                        {timeLabel(x.start)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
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
