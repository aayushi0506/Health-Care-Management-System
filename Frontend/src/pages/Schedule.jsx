import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";
import Alert from "../components/Alert";

const DAYS = [
  [1, "Mon"],
  [2, "Tue"],
  [3, "Wed"],
  [4, "Thu"],
  [5, "Fri"],
  [6, "Sat"],
  [0, "Sun"],
];

// Doctors choose the days and hours patients can book
export default function Schedule() {
  const [form, setForm] = useState({ workDays: [], startTime: "09:00", endTime: "17:00" });
  const [slotMinutes, setSlotMinutes] = useState(30);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ kind: "", text: "" });

  useEffect(() => {
    api
      .get("/users/availability")
      .then((res) => {
        const { workDays, startTime, endTime, slotMinutes: sm } = res.data;
        setForm({ workDays, startTime, endTime });
        setSlotMinutes(sm);
        setLoaded(true);
      })
      .catch((err) => setMsg({ kind: "error", text: errorMessage(err, "Could not load your schedule") }));
  }, []);

  const toggleDay = (d) =>
    setForm((f) => ({ ...f, workDays: f.workDays.includes(d) ? f.workDays.filter((x) => x !== d) : [...f.workDays, d] }));

  const save = async (e) => {
    e.preventDefault();
    setMsg({ kind: "", text: "" });
    if (!form.workDays.length) return setMsg({ kind: "error", text: "Choose at least one working day" });
    if (form.endTime <= form.startTime) return setMsg({ kind: "error", text: "The end time must be after the start time" });
    setSaving(true);
    try {
      await api.put("/users/availability", form);
      setMsg({ kind: "success", text: "Schedule saved. Patients will see these slots when booking." });
    } catch (err) {
      setMsg({ kind: "error", text: errorMessage(err, "Could not save your schedule") });
    } finally {
      setSaving(false);
    }
  };

  const count = (() => {
    const [sh, sm] = form.startTime.split(":").map(Number);
    const [eh, em] = form.endTime.split(":").map(Number);
    return Math.max(0, Math.floor((eh * 60 + em - (sh * 60 + sm)) / slotMinutes));
  })();

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl">My schedule</h1>
        <p className="text-ink/60 mt-1">Patients can only book inside these days and hours. Each visit takes {slotMinutes} minutes.</p>
      </div>

      <form onSubmit={save} className="card !p-5 sm:!p-6 space-y-5">
        <Alert kind={msg.kind || "error"}>{msg.text}</Alert>

        <fieldset>
          <legend className="text-sm text-ink/60 mb-2">Working days</legend>
          <div className="flex flex-wrap gap-2">
            {DAYS.map(([d, label]) => (
              <button
                type="button"
                key={d}
                disabled={!loaded}
                aria-pressed={form.workDays.includes(d)}
                onClick={() => toggleDay(d)}
                className={`${form.workDays.includes(d) ? "chip-active" : "chip"} !min-w-[52px] !normal-case`}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="s-start" className="block text-sm text-ink/60 mb-1">Starts at</label>
            <input id="s-start" type="time" className="input" value={form.startTime} disabled={!loaded}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          </div>
          <div>
            <label htmlFor="s-end" className="block text-sm text-ink/60 mb-1">Ends at</label>
            <input id="s-end" type="time" className="input" value={form.endTime} disabled={!loaded}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
          </div>
        </div>

        <p className="text-sm text-ink/60">That is {count} bookable slots on each working day.</p>
        <p className="text-xs text-ink/50">Appointments already booked are not changed.</p>

        <button disabled={saving || !loaded} className="btn-primary">{saving ? "Saving..." : "Save schedule"}</button>
      </form>
    </div>
  );
}
