import { useEffect, useState } from "react";
import axios from "axios";

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  const email = localStorage.getItem("email");

  const fetchPrescriptions = async () => {
    try {
      if (!email) {
        alert("Please login again");
        return;
      }

      const res = await axios.get(
        `http://localhost:5000/api/prescriptions/${email}`
      );

      setPrescriptions(res.data);
    } catch (error) {
      alert("Error fetching prescriptions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, [email]);

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">My Prescriptions</h2>

        <button
          onClick={fetchPrescriptions}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading prescriptions...</p>
      ) : prescriptions.length === 0 ? (
        <div className="bg-white p-6 rounded shadow text-gray-500">
          No prescriptions yet.
        </div>
      ) : (
        prescriptions.map((pres) => (
          <div
            key={pres._id}
            className="bg-white border p-6 mb-4 rounded-xl shadow hover:shadow-lg transition"
          >
            <div className="flex justify-between mb-2">
              <p className="font-semibold text-lg">
                Dr. {pres.doctorName}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(pres.createdAt).toLocaleDateString("en-IN")}
              </p>
            </div>

            <div className="mt-3">
              <p className="font-semibold">Medicines:</p>
              <p className="text-gray-700">{pres.medicines}</p>
            </div>

            {pres.notes && (
              <div className="mt-3">
                <p className="font-semibold">Notes:</p>
                <p className="text-gray-700">{pres.notes}</p>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}