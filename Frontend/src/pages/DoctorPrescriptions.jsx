import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function DoctorPrescription() {
  const navigate = useNavigate();

  const doctorName = localStorage.getItem("name");
  const role = localStorage.getItem("role");

  const [patientEmail, setPatientEmail] = useState("");
  const [medicines, setMedicines] = useState("");
  const [notes, setNotes] = useState("");
  const [prescriptions, setPrescriptions] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // =============================
  // Redirect if not doctor
  // =============================
  useEffect(() => {
    if (!doctorName || role !== "doctor") {
      navigate("/login");
    }
  }, [doctorName, role, navigate]);

  // =============================
  // Fetch Prescriptions (Doctor Only)
  // =============================
  const fetchPrescriptions = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/prescriptions/${doctorName}`
      );

      // filter prescriptions created by this doctor
      const filtered = res.data.filter(
        (p) => p.doctorName === doctorName
      );

      setPrescriptions(filtered);
    } catch (error) {
      console.log("Error fetching prescriptions");
    }
  };

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  // =============================
  // Add / Update
  // =============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/prescriptions/${editingId}`,
          { medicines, notes }
        );
      } else {
        await axios.post("http://localhost:5000/api/prescriptions", {
          patientEmail,
          doctorName,
          medicines,
          notes,
        });
      }

      setPatientEmail("");
      setMedicines("");
      setNotes("");
      setEditingId(null);

      fetchPrescriptions();
    } catch (error) {
      alert("Error saving prescription");
    }
  };

  // =============================
  // Edit
  // =============================
  const handleEdit = (pres) => {
    setEditingId(pres._id);
    setPatientEmail(pres.patientEmail);
    setMedicines(pres.medicines);
    setNotes(pres.notes);
  };

  // =============================
  // Delete
  // =============================
  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/api/prescriptions/${id}`);
    fetchPrescriptions();
  };

  return (
    <div className="p-10 space-y-10">

      <div className="bg-white p-8 rounded-xl shadow">
        <h2 className="text-2xl font-bold mb-6">
          {editingId ? "Edit Prescription" : "Add Prescription"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="email"
            placeholder="Patient Email"
            value={patientEmail}
            onChange={(e) => setPatientEmail(e.target.value)}
            className="w-full border p-3 rounded"
            required
            disabled={editingId}
          />

          <textarea
            placeholder="Medicines"
            value={medicines}
            onChange={(e) => setMedicines(e.target.value)}
            className="w-full border p-3 rounded"
            required
          />

          <textarea
            placeholder="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full border p-3 rounded"
          />

          <button className="bg-blue-600 text-white px-6 py-2 rounded">
            {editingId ? "Update Prescription" : "Add Prescription"}
          </button>

        </form>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6">My Prescriptions</h2>

        {prescriptions.length === 0 ? (
          <p>No prescriptions yet.</p>
        ) : (
          prescriptions.map((pres) => (
            <div
              key={pres._id}
              className="border p-6 mb-4 rounded shadow"
            >
              <p><strong>Patient:</strong> {pres.patientEmail}</p>
              <p><strong>Medicines:</strong> {pres.medicines}</p>
              {pres.notes && <p><strong>Notes:</strong> {pres.notes}</p>}

              <div className="mt-3 space-x-3">
                <button
                  onClick={() => handleEdit(pres)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(pres._id)}
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}