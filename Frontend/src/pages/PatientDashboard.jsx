import { useEffect, useState } from "react";

export default function PatientDashboard() {
  const [date, setDate] = useState("");
  const [stats, setStats] = useState({
    appointments: 0,
    records: 0,
    prescriptions: 0,
  });

  const [prescriptions, setPrescriptions] = useState([]);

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

    // 2️⃣ Fetch patient stats
    fetch("http://localhost:5000/api/patient/dashboard", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch patient dashboard");
        }
        return res.json();
      })
      .then((data) => {
        setStats(data);
      })
      .catch((err) => {
        console.log("Error fetching patient dashboard:", err);
      });

    // 3️⃣ Fetch prescriptions
    fetch("http://localhost:5000/api/prescriptions", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch prescriptions");
        }
        return res.json();
      })
      .then((data) => {
        setPrescriptions(data);
      })
      .catch((err) => {
        console.log("Error fetching prescriptions:", err);
      });

  }, []);

  return (
    <div className="space-y-10">

      {/* Welcome Card */}
      <div className="bg-gradient-to-r from-[#6EC6D9] to-[#8E8CD8] text-white p-10 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-semibold mb-3">
          Welcome to Harmony Medical Centre
        </h1>
        <p className="text-white/90">{date}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <StatCard title="My Appointments" value={stats.appointments} />
        <StatCard title="My Medical Records" value={stats.records} />
        <StatCard title="My Prescriptions" value={stats.prescriptions} />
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

      {/* 🩺 My Prescriptions Section */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="bg-[#0A0E27] text-white px-6 py-4">
          <h2 className="font-semibold text-lg">
            My Prescriptions
          </h2>
        </div>

        <div className="p-8">
          {prescriptions.length === 0 ? (
            <p className="text-gray-500 text-center">
              No prescriptions available.
            </p>
          ) : (
            <div className="space-y-6">
              {prescriptions.map((pres, index) => (
                <div
                  key={index}
                  className="border rounded-xl p-6 shadow-sm hover:shadow-md transition"
                >
                  <p><strong>Doctor:</strong> {pres.doctorName}</p>
                  <p><strong>Medicines:</strong> {pres.medicines}</p>
                  <p><strong>Notes:</strong> {pres.notes}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    {new Date(pres.date).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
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