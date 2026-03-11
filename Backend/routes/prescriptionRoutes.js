import express from "express";
import Prescription from "../models/Prescription.js";

const router = express.Router();


// ✅ Add Prescription (Doctor)
router.post("/", async (req, res) => {
  try {
    const { patientEmail, doctorName, medicines, notes } = req.body;

    const newPrescription = new Prescription({
      patientEmail,
      doctorName,
      medicines,
      notes
    });

    await newPrescription.save();
    res.status(201).json(newPrescription);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ Get Prescriptions (Patient)
router.get("/:email", async (req, res) => {
  try {
    const prescriptions = await Prescription.find({
      patientEmail: req.params.email
    }).sort({ date: -1 });

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ Update Prescription
router.put("/:id", async (req, res) => {
  try {
    const updated = await Prescription.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ✅ Delete Prescription
router.delete("/:id", async (req, res) => {
  try {
    await Prescription.findByIdAndDelete(req.params.id);
    res.json({ message: "Prescription deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;