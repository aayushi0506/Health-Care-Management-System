const router = require("express").Router();
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");
const { isId } = require("../utils/ids");

router.use(requireAuth);

const SLOT_MS = 30 * 60 * 1000; // an appointment blocks 30 minutes
const MAX_AHEAD_MS = 365 * 24 * 60 * 60 * 1000;

// Doctors: appointments with them. Patients: their own appointments.
router.get("/", async (req, res) => {
  const filter = req.user.role === "doctor" ? { doctor: req.user.id } : { patient: req.user.id };
  res.json(await Appointment.find(filter).sort({ date: 1 }));
});

// Patient books an appointment
router.post("/", requireRole("patient"), async (req, res) => {
  const { doctorId, date, reason } = req.body || {};

  if (!isId(doctorId)) return res.status(400).json({ message: "Please choose a doctor" });
  if (typeof reason !== "string" || !reason.trim()) {
    return res.status(400).json({ message: "Please enter a reason for the visit" });
  }
  const when = new Date(date);
  if (Number.isNaN(when.getTime())) {
    return res.status(400).json({ message: "Please choose a valid date and time" });
  }
  if (when.getTime() < Date.now() + 5 * 60 * 1000) {
    return res.status(400).json({ message: "Appointment must be in the future" });
  }
  if (when.getTime() > Date.now() + MAX_AHEAD_MS) {
    return res.status(400).json({ message: "Appointments can be booked up to one year ahead" });
  }

  const doctor = await User.findOne({ _id: doctorId, role: "doctor" });
  if (!doctor) return res.status(404).json({ message: "Doctor not found" });

  // Reject if the doctor already has an active appointment within the same 30-minute window
  const clash = await Appointment.findOne({
    doctor: doctor._id,
    status: { $in: ["pending", "confirmed"] },
    date: { $gt: new Date(when.getTime() - SLOT_MS), $lt: new Date(when.getTime() + SLOT_MS) },
  });
  if (clash) {
    return res.status(409).json({ message: "That time is not available. Please pick another slot." });
  }

  const created = await Appointment.create({
    patient: req.user.id,
    patientName: req.user.name,
    patientEmail: req.user.email,
    doctor: doctor._id,
    doctorName: doctor.name,
    date: when,
    reason: reason.trim(),
  });
  res.status(201).json(created);
});

const NEXT = { pending: ["confirmed", "cancelled"], confirmed: ["completed", "cancelled"] };

// Update status. Doctors: confirm / complete / cancel. Patients: cancel only.
router.patch("/:id/status", async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const { status } = req.body || {};
  const isDoctor = req.user.role === "doctor";

  const allowed = isDoctor ? ["confirmed", "completed", "cancelled"] : ["cancelled"];
  if (!allowed.includes(status)) {
    return res.status(403).json({ message: "You cannot set that status" });
  }

  const appt = await Appointment.findOne({
    _id: req.params.id,
    [isDoctor ? "doctor" : "patient"]: req.user.id,
  });
  if (!appt) return res.status(404).json({ message: "Appointment not found" });

  if (!(NEXT[appt.status] || []).includes(status)) {
    return res.status(400).json({ message: `A ${appt.status} appointment cannot be set to ${status}` });
  }

  appt.status = status;
  await appt.save();
  res.json(appt);
});

module.exports = router;
