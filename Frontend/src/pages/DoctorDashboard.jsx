import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, ClipboardList, FileText, Users } from "lucide-react";
import api from "../api";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import { fmtDateTime, isSameLocalDay } from "../utils";

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};

export default function DoctorDashboard() {
  const [stats, setStats] = useState({ patients: 0, appointments: 0, records: 0, prescriptions: 0 });
  const [todays, setTodays] = useState([]);
  const [pending, setPending] = useState(0);
  const navigate = useNavigate();
  const doctorName = sessionStorage.getItem("name");

  useEffect(() => {
    api.get("/dashboard").then((res) => setStats(res.data)).catch(() => {});
    api
      .get("/appointments")
      .then((res) => {
        const now = new Date();
        setPending(res.data.filter((a) => a.status === "pending").length);
        setTodays(
          res.data
            .filter((a) => a.status !== "cancelled" && isSameLocalDay(new Date(a.date), now))
            .sort((a, b) => new Date(a.date) - new Date(b.date))
        );
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6 md:space-y-8 max-w-5xl">
      <div>
        <h1 className="text-3xl md:text-4xl">{greeting()}, Dr. {doctorName}</h1>
        <p className="text-ink/60 mt-1">{today()}</p>
      </div>

      {pending > 0 && (
        <div className="rounded-xl bg-ink text-white p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-2xl font-display">
              {pending} appointment {pending === 1 ? "request needs" : "requests need"} your answer
            </p>
            <p className="text-white/70 mt-1">Patients are waiting for you to confirm a time.</p>
          </div>
          <button onClick={() => navigate("/doctor/appointments")} className="btn bg-white text-ink hover:bg-brand-soft">
            Review requests
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button onClick={() => navigate("/doctor/prescriptions")} className="btn-primary flex-1 sm:flex-none">
          <FileText size={18} /> Add prescription
        </button>
        <button onClick={() => navigate("/doctor/appointments")} className="btn-quiet flex-1 sm:flex-none">
          <CalendarDays size={18} /> Appointments
        </button>
        <button onClick={() => navigate("/doctor/patients")} className="btn-quiet flex-1 sm:flex-none">
          <Users size={18} /> Patients
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard title="Total patients" value={stats.patients} icon={Users} />
        <StatCard title="Upcoming appointments" value={stats.appointments} icon={CalendarDays} />
        <StatCard title="Medical records" value={stats.records} icon={ClipboardList} />
        <StatCard title="Prescriptions written" value={stats.prescriptions} icon={FileText} />
      </div>

      <section>
        <h2 className="text-2xl mb-3">Today’s appointments</h2>
        {todays.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No appointments today" hint="Confirmed and pending visits for today will appear here." />
        ) : (
          <div className="card divide-y divide-ink/10 !p-0">
            {todays.map((a) => (
              <div key={a._id} className="p-4 flex flex-wrap justify-between items-center gap-2">
                <div>
                  <p className="font-medium">{a.patientName}</p>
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
    </div>
  );
}
