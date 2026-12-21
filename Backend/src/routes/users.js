const router = require("express").Router();
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const MedicalRecord = require("../models/MedicalRecord");
const { requireAuth, requireRole } = require("../middleware/auth");
const { relatedPatientIds } = require("../utils/relations");
const { DEFAULT_SPECIALIZATION } = require("../data/specializations");
const { isId } = require("../utils/ids");
const { SLOT_MINUTES, SLOT_MS, getAvailability, parseAvailability, slotStarts } = require("../utils/slots");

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

// Free and taken slots for one doctor on one day: GET /users/doctors/:id/slots?date=YYYY-MM-DD
router.get("/doctors/:id/slots", async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ message: "Invalid doctor" });
  const doctor = await User.findOne({ _id: req.params.id, role: "doctor" }).select("name availability");
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });

  const starts = slotStarts(req.query.date, getAvailability(doctor));
  if (!starts) return res.status(400).json({ message: "Please choose a valid date" });
  if (!starts.length) return res.json({ date: req.query.date, slots: [] });

  const first = starts[0].getTime();
  const last = starts[starts.length - 1].getTime();
  const taken = await Appointment.find({
    doctor: doctor._id,
    status: { $in: ["pending", "confirmed"] },
    date: { $gt: new Date(first - SLOT_MS), $lt: new Date(last + SLOT_MS) },
  }).select("date");

  const earliest = Date.now() + 5 * 60 * 1000;
  res.json({
    date: req.query.date,
    slots: starts.map((s) => ({
      start: s.toISOString(),
      available:
        s.getTime() >= earliest &&
        !taken.some((a) => a.date.getTime() > s.getTime() - SLOT_MS && a.date.getTime() < s.getTime() + SLOT_MS),
    })),
  });
});

// A doctor's own working hours
router.get("/availability", requireRole("doctor"), async (req, res) => {
  const doctor = await User.findById(req.user.id).select("availability");
  res.json({ ...getAvailability(doctor), slotMinutes: SLOT_MINUTES });
});

router.put("/availability", requireRole("doctor"), async (req, res) => {
  const { value, error } = parseAvailability(req.body);
  if (error) return res.status(400).json({ message: error });
  await User.updateOne({ _id: req.user.id }, { $set: { availability: value } });
  res.json({ ...value, slotMinutes: SLOT_MINUTES });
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
