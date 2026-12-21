const router = require("express").Router();
const Prescription = require("../models/Prescription");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");
const { requireAuth } = require("../middleware/auth");
const { relatedPatientIds } = require("../utils/relations");

const ACTIVE = { $in: ["pending", "confirmed"] };

// One endpoint for both roles; stats are derived from the logged-in user
router.get("/", requireAuth, async (req, res) => {
  const now = new Date();

  if (req.user.role === "doctor") {
    const id = req.user.id;
    const [patients, upcoming, records, prescriptions] = await Promise.all([
      relatedPatientIds(id),
      Appointment.countDocuments({ doctor: id, status: ACTIVE, date: { $gte: now } }),
      MedicalRecord.countDocuments({ doctor: id }),
      Prescription.countDocuments({ doctor: id }),
    ]);
    return res.json({ patients: patients.length, appointments: upcoming, records, prescriptions });
  }

  const id = req.user.id;
  const [upcoming, records, prescriptions] = await Promise.all([
    Appointment.countDocuments({ patient: id, status: ACTIVE, date: { $gte: now } }),
    MedicalRecord.countDocuments({ patient: id }),
    Prescription.countDocuments({ patient: id }),
  ]);
  res.json({ appointments: upcoming, records, prescriptions });
});

module.exports = router;
