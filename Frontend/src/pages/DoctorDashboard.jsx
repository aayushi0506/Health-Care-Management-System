import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function DoctorDashboard() {
  const [date, setDate] = useState("");
  const [stats, setStats] = useState({
    patients: 0,
    appointments: 0,
    records: 0,
    prescriptions: 0,
  });

  const navigate = useNavigate();
  const doctorName = localStorage.getItem("name");

  useEffect(() => {
    // 1️⃣ Set today's date
    const today = new Date();
    const formatted = today.toLocaleDateString("en-IN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    setDate(formatted);

    // 2️⃣ Fetch dashboard stats
    fetch(`http://localhost:5000/api/doctor/dashboard/${doctorName}`)
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
      })
      .catch((err) => {
        console.log("Error fetching dashboard data:", err);
      });

  }, [doctorName]);

  return (
    <div className="space-y-10">

      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-[#6EC6D9] to-[#8E8CD8] text-white p-10 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-semibold mb-3">
          Welcome Dr. {doctorName}
        </h1>
        <p className="text-white/90">{date}</p>
      </div>

      {/* Quick Action Buttons */}
      <div className="flex flex-wrap gap-4">
        <button
          onClick={() => navigate("/doctor/patients")}
          className="bg-[#0A0E27] text-white px-6 py-3 rounded-xl shadow hover:bg-[#1b2045] transition"
        >
          View Patients
        </button>

        <button
          onClick={() => navigate("/doctor/prescriptions")}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl shadow hover:bg-blue-700 transition"
        >
          Add Prescription
        </button>

        <button
          onClick={() => navigate("/doctor/appointments")}
          className="bg-green-600 text-white px-6 py-3 rounded-xl shadow hover:bg-green-700 transition"
        >
          View Appointments
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <StatCard title="Total Patients" value={stats.patients} />
        <StatCard title="Today's Appointments" value={stats.appointments} />
        <StatCard title="Medical Records" value={stats.records} />
        <StatCard title="Active Prescriptions" value={stats.prescriptions} />
      </div>

      {/* Appointments Section */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4 flex justify-between items-center">
          <h2 className="font-semibold text-lg">
            Today's Appointments
          </h2>

          <span className="bg-gray-700 px-4 py-1 rounded-full text-sm">
            {stats.appointments} appointments
          </span>
        </div>

        <div className="p-8 text-gray-500 text-center">
          No appointments today.
        </div>
      </div>

    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition duration-300">
      <p className="text-gray-500 text-sm mb-2">
        {title}
      </p>
      <h3 className="text-3xl font-bold text-gray-800">
        {value}
      </h3>
    </div>
  );
}