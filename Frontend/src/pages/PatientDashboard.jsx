import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ClipboardList, FileText, Plus, Pill } from "lucide-react";
import api from "../api";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import { fmtDateTime, fmtDate, fmtDateOnly } from "../utils";

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function PatientDashboard() {
  const [stats, setStats] = useState({ appointments: 0, records: 0, prescriptions: 0 });
  const [prescriptions, setPrescriptions] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const navigate = useNavigate();
  const name = sessionStorage.getItem("name");

  useEffect(() => {
    api.get("/dashboard").then((res) => setStats(res.data)).catch(() => {});
    api.get("/prescriptions").then((res) => setPrescriptions(res.data.slice(0, 5))).catch(() => {});
    api
      .get("/appointments")
      .then((res) => {
        const now = Date.now();
        setUpcoming(
          res.data
            .filter((a) => (a.status === "pending" || a.status === "confirmed") && new Date(a.date).getTime() >= now)
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 3)
        );
      })
      .catch(() => {});
  }, []);

  const next = upcoming[0];

  return (
    <div className="space-y-6 md:space-y-8 max-w-5xl">
      <div>
        <h1 className="text-3xl md:text-4xl">{greeting()}{name ? `, ${name}` : ""}</h1>
        <p className="text-ink/60 mt-1">{today()}</p>
      </div>

      {next ? (
        <div className="rounded-xl bg-ink text-white p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-white/60 text-sm">Your next appointment</p>
            <p className="text-2xl font-display mt-1">{fmtDateTime(next.date)}</p>
            <p className="text-white/80 mt-1">Dr. {next.doctorName} · {next.reason}</p>
          </div>
          <StatusBadge status={next.status} />
        </div>
      ) : (
        <div className="rounded-xl bg-brand-soft p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xl font-display">No appointments coming up</p>
            <p className="text-ink/70 mt-1">Choose a doctor by specialization and request a time.</p>
          </div>
          <button onClick={() => navigate("/patient/appointments")} className="btn-primary">
            <CalendarDays size={18} /> Book appointment
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {next && (
          <button onClick={() => navigate("/patient/appointments")} className="btn-primary flex-1 sm:flex-none">
            <CalendarDays size={18} /> Book appointment
          </button>
        )}
        <button onClick={() => navigate("/patient/prescriptions?add=1")} className="btn-quiet flex-1 sm:flex-none">
          <Plus size={18} /> Add previous prescription
        </button>
        <button onClick={() => navigate("/patient/medicines")} className="btn-quiet flex-1 sm:flex-none">
          <Pill size={18} /> Find medicines
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <StatCard title="Upcoming appointments" value={stats.appointments} icon={CalendarDays} />
        <StatCard title="Medical records" value={stats.records} icon={ClipboardList} />
        <StatCard title="Prescriptions" value={stats.prescriptions} icon={FileText} />
      </div>

      <section>
        <h2 className="text-2xl mb-3">Upcoming appointments</h2>
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Nothing scheduled" hint="Appointments you request will show up here." />
        ) : (
          <div className="card divide-y divide-ink/10 !p-0">
            {upcoming.map((a) => (
              <div key={a._id} className="p-4 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p className="font-medium">Dr. {a.doctorName}</p>
                  <p className="text-sm text-ink/60">{a.reason}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm">{fmtDateTime(a.date)}</p>
                  <StatusBadge status={a.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl mb-3">Recent prescriptions</h2>
        {prescriptions.length === 0 ? (
          <EmptyState icon={FileText} title="No prescriptions yet" hint="Prescriptions from your doctors appear here. You can also add old ones yourself.">
            <button onClick={() => navigate("/patient/prescriptions?add=1")} className="btn-quiet">
              <Plus size={18} /> Add previous prescription
            </button>
          </EmptyState>
        ) : (
          <div className="space-y-3">
            {prescriptions.map((p) => (
              <div key={p._id} className="card">
                <div className="flex flex-wrap justify-between gap-2">
                  <p className="font-medium">{p.source === "patient" ? p.doctorName : `Dr. ${p.doctorName}`}</p>
                  <p className="text-sm text-ink/60">{p.prescribedOn ? fmtDateOnly(p.prescribedOn) : fmtDate(p.createdAt)}</p>
                </div>
                <p className="mt-2 whitespace-pre-line break-words">{p.medicines}</p>
                {p.notes && <p className="mt-1 text-sm text-ink/60 whitespace-pre-line break-words">{p.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
