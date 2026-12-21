import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import api, { errorMessage } from "../api";
import Alert from "../components/Alert";
import EmptyState from "../components/EmptyState";
import Skeleton from "../components/Skeleton";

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
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h1 className="text-3xl">My patients</h1>
        <input
          type="search"
          placeholder="Search by name or email"
          className="input sm:w-72"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="mb-4"><Alert>{error}</Alert></div>

      {loading ? (
        <Skeleton />
      ) : shown.length === 0 ? (
        <EmptyState
          icon={Users}
          title={patients.length === 0 ? "No patients yet" : "No patients match your search"}
          hint={
            patients.length === 0
              ? "Patients appear here once they book with you, or you add a prescription or record for them."
              : "Try a different name or email."
          }
        />
      ) : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-brand-soft text-sm">
              <tr>
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Appointments</th>
                <th className="p-4 font-medium">Prescriptions</th>
                <th className="p-4 font-medium">Records</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => (
                <tr key={p.id} className="border-t border-ink/10">
                  <td className="p-4 font-medium whitespace-nowrap">{p.name}</td>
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
