const router = require("express").Router();
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");
const { isId } = require("../utils/ids");
const { SLOT_MS, getAvailability, slotStarts, clinicDateOf } = require("../utils/slots");

router.use(requireAuth);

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

  // The time must be one of the doctor's real slots (their working days and hours)
  const daySlots = slotStarts(clinicDateOf(when), getAvailability(doctor)) || [];
  if (!daySlots.some((s) => s.getTime() === when.getTime())) {
    return res.status(400).json({ message: "Please choose one of the doctor's available time slots" });
  }

  // Reject if the doctor already has an active appointment within the same 30-minute window
  const clash = await Appointment.findOne({
    doctor: doctor._id,
    status: { $in: ["pending", "confirmed"] },
    date: { $gt: new Date(when.getTime() - SLOT_MS), $lt: new Date(when.getTime() + SLOT_MS) },
  });
  if (clash) {
    return res.status(409).json({ message: "That time is not available. Please pick another slot." });
  }

  try {
    const created = await Appointment.create({
      patient: req.user.id,
      patientName: req.user.name,
      patientEmail: req.user.email,
      doctor: doctor._id,
      doctorName: doctor.name,
      date: when,
      reason: reason.trim(),
      activeSlot: `${doctor._id}:${when.getTime()}`,
    });
    res.status(201).json(created);
  } catch (err) {
    // Someone else booked this exact slot a moment ago
    if (err.code === 11000) {
      return res.status(409).json({ message: "That time is not available. Please pick another slot." });
    }
    throw err;
  }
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
  if (status === "completed" || status === "cancelled") appt.activeSlot = undefined; // frees the slot
  await appt.save();
  res.json(appt);
});

module.exports = router;
