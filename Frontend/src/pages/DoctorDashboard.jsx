import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import StatCard from "../components/StatCard";
import { fmtDateTime, isSameLocalDay } from "../utils";

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

export default function DoctorDashboard() {
  const [stats, setStats] = useState({ patients: 0, appointments: 0, records: 0, prescriptions: 0 });
  const [todays, setTodays] = useState([]);
  const navigate = useNavigate();
  const doctorName = sessionStorage.getItem("name");

  useEffect(() => {
    api.get("/dashboard").then((res) => setStats(res.data)).catch(() => {});
    api
      .get("/appointments")
      .then((res) => {
        const now = new Date();
        setTodays(res.data.filter((a) => a.status !== "cancelled" && isSameLocalDay(new Date(a.date), now)));
      })
      .catch(() => {});
  }, []);

  const btn = "px-5 py-3 rounded-xl shadow text-white transition flex-1 sm:flex-none whitespace-nowrap";

  return (
    <div className="space-y-6 md:space-y-10">
      <div className="bg-gradient-to-r from-[#6EC6D9] to-[#8E8CD8] text-white p-6 md:p-10 rounded-2xl shadow-lg">
        <h1 className="text-2xl md:text-4xl font-semibold mb-3">Welcome Dr. {doctorName}</h1>
        <p className="text-white/90">{today()}</p>
      </div>

      <div className="flex flex-wrap gap-4">
        <button onClick={() => navigate("/doctor/patients")} className={`${btn} bg-[#0A0E27] hover:bg-[#1b2045]`}>View Patients</button>
        <button onClick={() => navigate("/doctor/prescriptions")} className={`${btn} bg-blue-600 hover:bg-blue-700`}>Add Prescription</button>
        <button onClick={() => navigate("/doctor/appointments")} className={`${btn} bg-green-600 hover:bg-green-700`}>View Appointments</button>
        <button onClick={() => navigate("/doctor/medicines")} className={`${btn} bg-purple-600 hover:bg-purple-700`}>Manage Medicines</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-8">
        <StatCard title="Total Patients" value={stats.patients} />
        <StatCard title="Upcoming Appointments" value={stats.appointments} />
        <StatCard title="Medical Records" value={stats.records} />
        <StatCard title="Prescriptions Written" value={stats.prescriptions} />
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4 flex justify-between items-center">
          <h2 className="font-semibold text-lg">Today's Appointments</h2>
          <span className="bg-gray-700 px-4 py-1 rounded-full text-sm">{todays.length} appointments</span>
        </div>
        {todays.length === 0 ? (
          <div className="p-8 text-gray-500 text-center">No appointments today.</div>
        ) : (
          <div className="divide-y">
            {todays.map((a) => (
              <div key={a._id} className="p-5 flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-medium">{a.patientName}</p>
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
    </div>
  );
}
