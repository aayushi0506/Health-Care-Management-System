import { useEffect, useState } from "react";
import api from "../api";
import StatCard from "../components/StatCard";

const today = () =>
  new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

export default function PatientDashboard() {
  const [stats, setStats] = useState({ appointments: 0, records: 0, prescriptions: 0 });
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    api.get("/dashboard").then((res) => setStats(res.data)).catch(() => {});
    api.get("/prescriptions").then((res) => setPrescriptions(res.data.slice(0, 5))).catch(() => {});
  }, []);

  return (
    <div className="space-y-10">
      <div className="bg-gradient-to-r from-[#6EC6D9] to-[#8E8CD8] text-white p-10 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-semibold mb-3">Welcome to Harmony Medical Centre</h1>
        <p className="text-white/90">{today()}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard title="My Appointments" value={stats.appointments} />
        <StatCard title="My Medical Records" value={stats.records} />
        <StatCard title="My Prescriptions" value={stats.prescriptions} />
      </div>

      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4">
          <h2 className="font-semibold text-lg">Recent Prescriptions</h2>
        </div>
        <div className="p-8">
          {prescriptions.length === 0 ? (
            <p className="text-gray-500 text-center">No prescriptions available.</p>
          ) : (
            <div className="space-y-6">
              {prescriptions.map((p) => (
                <div key={p._id} className="border rounded-xl p-6 shadow-sm hover:shadow-md transition">
                  <p><strong>Doctor:</strong> {p.doctorName}</p>
                  <p><strong>Medicines:</strong> {p.medicines}</p>
                  {p.notes && <p><strong>Notes:</strong> {p.notes}</p>}
                  <p className="text-sm text-gray-500 mt-2">{new Date(p.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
