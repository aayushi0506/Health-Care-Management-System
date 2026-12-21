import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import StatCard from "../components/StatCard";
import { fmtDateTime, fmtDate, fmtDateOnly } from "../utils";

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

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
            .slice(0, 3)
        );
      })
      .catch(() => {});
  }, []);

  const btn = "px-5 py-3 rounded-xl shadow text-white transition flex-1 sm:flex-none whitespace-nowrap";

  return (
    <div className="space-y-6 md:space-y-10">
      <div className="bg-gradient-to-r from-[#6EC6D9] to-[#8E8CD8] text-white p-6 md:p-10 rounded-2xl shadow-lg">
        <h1 className="text-2xl md:text-4xl font-semibold mb-3">Welcome{name ? `, ${name}` : ""}</h1>
        <p className="text-white/90">{today()}</p>
      </div>

      <div className="flex flex-wrap gap-4">
        <button onClick={() => navigate("/patient/appointments")} className={`${btn} bg-blue-600 hover:bg-blue-700`}>Book Appointment</button>
        <button onClick={() => navigate("/patient/medicines")} className={`${btn} bg-purple-600 hover:bg-purple-700`}>Find Medicines</button>
        <button onClick={() => navigate("/patient/prescriptions")} className={`${btn} bg-[#0A0E27] hover:bg-[#1b2045]`}>My Prescriptions</button>
        <button onClick={() => navigate("/patient/prescriptions?add=1")} className={`${btn} bg-green-600 hover:bg-green-700`}>Add Previous Prescription</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
        <StatCard title="Upcoming Appointments" value={stats.appointments} />
        <StatCard title="My Medical Records" value={stats.records} />
        <StatCard title="My Prescriptions" value={stats.prescriptions} />
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4">
          <h2 className="font-semibold text-lg">Upcoming Appointments</h2>
        </div>
        {upcoming.length === 0 ? (
          <div className="p-8 text-gray-500 text-center">No upcoming appointments.</div>
        ) : (
          <div className="divide-y">
            {upcoming.map((a) => (
              <div key={a._id} className="p-5 flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-medium">Dr. {a.doctorName}</p>
                  <p className="text-sm text-gray-500">{a.reason}</p>
                </div>
                <div className="text-right">
                  <p>{fmtDateTime(a.date)}</p>
                  <p className="text-sm capitalize text-gray-500">{a.status}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4">
          <h2 className="font-semibold text-lg">Recent Prescriptions</h2>
        </div>
        <div className="p-4 md:p-8">
          {prescriptions.length === 0 ? (
            <p className="text-gray-500 text-center">No prescriptions available.</p>
          ) : (
            <div className="space-y-6">
              {prescriptions.map((p) => (
                <div key={p._id} className="border rounded-xl p-4 md:p-6 shadow-sm hover:shadow-md transition">
                  <p><strong>Doctor:</strong> {p.source === "patient" ? p.doctorName : `Dr. ${p.doctorName}`}</p>
                  <p><strong>Medicines:</strong> {p.medicines}</p>
                  {p.notes && <p><strong>Notes:</strong> {p.notes}</p>}
                  <p className="text-sm text-gray-500 mt-2">{p.prescribedOn ? fmtDateOnly(p.prescribedOn) : fmtDate(p.createdAt)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
