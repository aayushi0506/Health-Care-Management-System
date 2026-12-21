const router = require("express").Router();
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const MedicalRecord = require("../models/MedicalRecord");
const { requireAuth, requireRole } = require("../middleware/auth");
const { relatedPatientIds } = require("../utils/relations");
const { DEFAULT_SPECIALIZATION } = require("../data/specializations");

router.use(requireAuth);

// Doctors list (used by patients to book appointments)
router.get("/doctors", async (_req, res) => {
  const doctors = await User.find({ role: "doctor" }).select("name specialization").sort({ name: 1 });
  res.json(
    doctors.map((d) => ({
      id: d._id,
      name: d.name,
      // doctors who registered before specializations existed
      specialization: d.specialization || DEFAULT_SPECIALIZATION,
    }))
  );
});

// A doctor's patients: only people they have an appointment/prescription/record with
router.get("/patients", requireRole("doctor"), async (req, res) => {
  const ids = await relatedPatientIds(req.user.id);
  if (!ids.length) return res.json([]);

  const [users, appts, rxs, recs] = await Promise.all([
    User.find({ _id: { $in: ids }, role: "patient" }).select("name email").sort({ name: 1 }),
    Appointment.find({ doctor: req.user.id }).select("patient"),
    Prescription.find({ doctor: req.user.id }).select("patient"),
    MedicalRecord.find({ doctor: req.user.id }).select("patient"),
  ]);

  const count = (list) =>
    list.reduce((m, x) => m.set(String(x.patient), (m.get(String(x.patient)) || 0) + 1), new Map());
  const a = count(appts);
  const p = count(rxs);
  const r = count(recs);

  res.json(
    users.map((u) => ({
      id: u._id,
      name: u.name,
      email: u.email,
      appointments: a.get(String(u._id)) || 0,
      prescriptions: p.get(String(u._id)) || 0,
      records: r.get(String(u._id)) || 0,
    }))
  );
});

module.exports = router;
