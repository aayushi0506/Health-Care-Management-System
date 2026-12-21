const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const MedicalRecord = require("../models/MedicalRecord");

// Patients a doctor is connected to (via appointments, prescriptions or records)
async function relatedPatientIds(doctorId) {
  const [a, p, r] = await Promise.all([
    Appointment.distinct("patient", { doctor: doctorId }),
    Prescription.distinct("patient", { doctor: doctorId }),
    MedicalRecord.distinct("patient", { doctor: doctorId }),
  ]);
  return [...new Set([...a, ...p, ...r].map(String))];
}

module.exports = { relatedPatientIds };
