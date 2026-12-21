const router = require("express").Router();
const mongoose = require("mongoose");
const Prescription = require("../models/Prescription");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middleware/auth");

router.use(requireAuth);

const validId = (id) => mongoose.isValidObjectId(id);

// List: doctors see what they wrote, patients see what they received
router.get("/", async (req, res) => {
  const filter =
    req.user.role === "doctor" ? { doctor: req.user.id } : { patient: req.user.id };
  const items = await Prescription.find(filter).sort({ createdAt: -1 });
  res.json(items);
});

// Create (doctor only)
router.post("/", requireRole("doctor"), async (req, res) => {
  const { patientEmail, medicines, notes } = req.body || {};
  if (typeof patientEmail !== "string" || typeof medicines !== "string" || !medicines.trim()) {
    return res.status(400).json({ message: "Patient email and medicines are required" });
  }

  const patient = await User.findOne({
    email: patientEmail.trim().toLowerCase(),
    role: "patient",
  });
  if (!patient) {
    return res.status(404).json({ message: "No registered patient with that email" });
  }

  const created = await Prescription.create({
    doctor: req.user.id,
    doctorName: req.user.name,
    patient: patient._id,
    patientEmail: patient.email,
    medicines: medicines.trim(),
    notes: typeof notes === "string" ? notes.trim() : "",
  });
  res.status(201).json(created);
});

// Update (only the doctor who wrote it; only medicines/notes are editable)
router.put("/:id", requireRole("doctor"), async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const { medicines, notes } = req.body || {};
  if (typeof medicines !== "string" || !medicines.trim()) {
    return res.status(400).json({ message: "Medicines are required" });
  }

  const updated = await Prescription.findOneAndUpdate(
    { _id: req.params.id, doctor: req.user.id },
    { medicines: medicines.trim(), notes: typeof notes === "string" ? notes.trim() : "" },
    { returnDocument: "after", runValidators: true }
  );
  if (!updated) return res.status(404).json({ message: "Prescription not found" });
  res.json(updated);
});

// Delete (only the doctor who wrote it)
router.delete("/:id", requireRole("doctor"), async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const deleted = await Prescription.findOneAndDelete({
    _id: req.params.id,
    doctor: req.user.id,
  });
  if (!deleted) return res.status(404).json({ message: "Prescription not found" });
  res.json({ message: "Prescription deleted" });
});

module.exports = router;
