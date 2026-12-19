import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api";

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/prescriptions");
      setPrescriptions(res.data);
    } catch (err) {
      setError(errorMessage(err, "Error fetching prescriptions"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">My Prescriptions</h2>
        <button onClick={load} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
          Refresh
        </button>
      </div>

      {error && <div className="bg-red-100 text-red-600 p-3 rounded mb-4">{error}</div>}

      {loading ? (
        <p>Loading prescriptions...</p>
      ) : prescriptions.length === 0 ? (
        <div className="bg-white p-6 rounded shadow text-gray-500">No prescriptions yet.</div>
      ) : (
        prescriptions.map((p) => (
          <div key={p._id} className="bg-white border p-6 mb-4 rounded-xl shadow hover:shadow-lg transition">
            <div className="flex justify-between mb-2">
              <p className="font-semibold text-lg">Dr. {p.doctorName}</p>
              <p className="text-sm text-gray-500">{new Date(p.createdAt).toLocaleDateString("en-IN")}</p>
            </div>
            <div className="mt-3">
              <p className="font-semibold">Medicines:</p>
              <p className="text-gray-700 whitespace-pre-line">{p.medicines}</p>
            </div>
            {p.notes && (
              <div className="mt-3">
                <p className="font-semibold">Notes:</p>
                <p className="text-gray-700 whitespace-pre-line">{p.notes}</p>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
