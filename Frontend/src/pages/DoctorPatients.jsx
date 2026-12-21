import { useEffect, useState } from "react";
import api, { errorMessage } from "../api";

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    api
      .get("/users/patients")
      .then((res) => setPatients(res.data))
      .catch((err) => setError(errorMessage(err, "Error loading patients")))
      .finally(() => setLoading(false));
  }, []);

  const term = q.trim().toLowerCase();
  const shown = term
    ? patients.filter((p) => p.name.toLowerCase().includes(term) || p.email.includes(term))
    : patients;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="text-2xl md:text-3xl font-bold">My Patients</h2>
        <input
          placeholder="Search by name or email"
          className="border p-2 rounded w-full sm:w-64"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</div>}

      {loading ? (
        <p>Loading patients...</p>
      ) : shown.length === 0 ? (
        <div className="bg-white p-6 rounded shadow text-gray-500">
          {patients.length === 0
            ? "No patients yet. Patients appear here once they book an appointment with you or you add a prescription or record for them."
            : "No patients match your search."}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-[#0A0E27] text-white">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Appointments</th>
                <th className="p-4">Prescriptions</th>
                <th className="p-4">Records</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id} className="border-t">
                  <td className="p-4 font-medium">{p.name}</td>
                  <td className="p-4">{p.email}</td>
                  <td className="p-4">{p.appointments}</td>
                  <td className="p-4">{p.prescriptions}</td>
                  <td className="p-4">{p.records}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
