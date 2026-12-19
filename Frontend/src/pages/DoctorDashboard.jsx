import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import StatCard from "../components/StatCard";

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

export default function DoctorDashboard() {
  const [stats, setStats] = useState({ patients: 0, appointments: 0, records: 0, prescriptions: 0 });
  const navigate = useNavigate();
  const doctorName = localStorage.getItem("name");

  useEffect(() => {
    api.get("/dashboard").then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="space-y-10">
      <div className="bg-gradient-to-r from-[#6EC6D9] to-[#8E8CD8] text-white p-10 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-semibold mb-3">Welcome Dr. {doctorName}</h1>
        <p className="text-white/90">{today()}</p>
      </div>

      <div className="flex flex-wrap gap-4">
        <button onClick={() => navigate("/doctor/patients")} className="bg-[#0A0E27] text-white px-6 py-3 rounded-xl shadow hover:bg-[#1b2045] transition">View Patients</button>
        <button onClick={() => navigate("/doctor/prescriptions")} className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow hover:bg-blue-700 transition">Add Prescription</button>
        <button onClick={() => navigate("/doctor/appointments")} className="bg-green-600 text-white px-6 py-3 rounded-xl shadow hover:bg-green-700 transition">View Appointments</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <StatCard title="Total Patients" value={stats.patients} />
        <StatCard title="Today's Appointments" value={stats.appointments} />
        <StatCard title="Medical Records" value={stats.records} />
        <StatCard title="Active Prescriptions" value={stats.prescriptions} />
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4 flex justify-between items-center">
          <h2 className="font-semibold text-lg">Today's Appointments</h2>
          <span className="bg-gray-700 px-4 py-1 rounded-full text-sm">{stats.appointments} appointments</span>
        </div>
        <div className="p-8 text-gray-500 text-center">No appointments today.</div>
      </div>
    </div>
  );
}
