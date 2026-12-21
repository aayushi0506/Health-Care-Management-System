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
  const items = await Prescription.find(filter);
  // Newest first, by visit date when there is one (patient-added), otherwise by created time
  const when = (p) => new Date(p.prescribedOn || p.createdAt).getTime();
  items.sort((a, b) => when(b) - when(a));
  res.json(items);
});

// ---- Patients: add / edit / delete prescriptions from earlier visits ----
const MIN_DATE = new Date("1950-01-01");

// Returns { error } or { value } for the shared patient form fields
function parsePatientBody(body) {
  const { doctorName, prescribedOn, medicines, notes } = body || {};
  if (typeof medicines !== "string" || !medicines.trim()) {
    return { error: "Please enter the medicines" };
  }
  if (medicines.trim().length > 2000 || (typeof notes === "string" && notes.trim().length > 2000)) {
    return { error: "Medicines and notes can be at most 2000 characters" };
  }
  if (typeof doctorName === "string" && doctorName.trim().length > 100) {
    return { error: "Doctor name is too long" };
  }
  const when = new Date(prescribedOn);
  if (typeof prescribedOn !== "string" || Number.isNaN(when.getTime())) {
    return { error: "Please enter the date of the prescription" };
  }
  // a day of slack so a patient's "today" in any timezone is accepted
  if (when > new Date(Date.now() + 24 * 60 * 60 * 1000) || when < MIN_DATE) {
    return { error: "The prescription date cannot be in the future" };
  }
  return {
    value: {
      doctorName:
        typeof doctorName === "string" && doctorName.trim()
          ? doctorName.trim().replace(/^dr\.?\s+/i, "")
          : "Not specified",
      prescribedOn: when,
      medicines: medicines.trim(),
      notes: typeof notes === "string" ? notes.trim() : "",
    },
  };
}

router.post("/mine", requireRole("patient"), async (req, res) => {
  const { error, value } = parsePatientBody(req.body);
  if (error) return res.status(400).json({ message: error });

  const created = await Prescription.create({
    ...value,
    source: "patient",
    patient: req.user.id,
    patientEmail: req.user.email,
  });
  res.status(201).json(created);
});

router.put("/mine/:id", requireRole("patient"), async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const { error, value } = parsePatientBody(req.body);
  if (error) return res.status(400).json({ message: error });

  const updated = await Prescription.findOneAndUpdate(
    { _id: req.params.id, patient: req.user.id, source: "patient" },
    value,
    { returnDocument: "after", runValidators: true }
  );
  if (!updated) return res.status(404).json({ message: "Prescription not found" });
  res.json(updated);
});

router.delete("/mine/:id", requireRole("patient"), async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid id" });
  const deleted = await Prescription.findOneAndDelete({
    _id: req.params.id,
    patient: req.user.id,
    source: "patient",
  });
  if (!deleted) return res.status(404).json({ message: "Prescription not found" });
  res.json({ message: "Prescription deleted" });
});

// ---- Doctors ----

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
