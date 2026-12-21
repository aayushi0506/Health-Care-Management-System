const router = require("express").Router();
const MedicalRecord = require("../models/MedicalRecord");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");
const { isId } = require("../utils/ids");

router.use(requireAuth);

const clean = (v) => (typeof v === "string" ? v.trim() : "");

// Doctors see records they wrote; patients see their own
router.get("/", async (req, res) => {
  const filter = req.user.role === "doctor" ? { doctor: req.user.id } : { patient: req.user.id };
  res.json(await MedicalRecord.find(filter).sort({ createdAt: -1 }));
});

router.post("/", requireRole("doctor"), async (req, res) => {
  const { patientEmail, diagnosis, treatment, notes } = req.body || {};
  if (typeof patientEmail !== "string" || !clean(diagnosis)) {
    return res.status(400).json({ message: "Patient email and diagnosis are required" });
  }
  const patient = await User.findOne({ email: patientEmail.trim().toLowerCase(), role: "patient" });
  if (!patient) return res.status(404).json({ message: "No registered patient with that email" });

  const created = await MedicalRecord.create({
    doctor: req.user.id,
    doctorName: req.user.name,
    patient: patient._id,
    patientName: patient.name,
    patientEmail: patient.email,
    diagnosis: clean(diagnosis),
    treatment: clean(treatment),
    notes: clean(notes),
  });
  res.status(201).json(created);
});

router.put("/:id", requireRole("doctor"), async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const { diagnosis, treatment, notes } = req.body || {};
  if (!clean(diagnosis)) return res.status(400).json({ message: "Diagnosis is required" });

  const updated = await MedicalRecord.findOneAndUpdate(
    { _id: req.params.id, doctor: req.user.id },
    { diagnosis: clean(diagnosis), treatment: clean(treatment), notes: clean(notes) },
    { returnDocument: "after", runValidators: true }
  );
  if (!updated) return res.status(404).json({ message: "Record not found" });
  res.json(updated);
});

router.delete("/:id", requireRole("doctor"), async (req, res) => {
  if (!isId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const deleted = await MedicalRecord.findOneAndDelete({ _id: req.params.id, doctor: req.user.id });
  if (!deleted) return res.status(404).json({ message: "Record not found" });
  res.json({ message: "Record deleted" });
});

module.exports = router;
