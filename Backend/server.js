const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// =============================
// Middleware
// =============================
app.use(cors());
app.use(express.json());

// =============================
// MongoDB Connection
// =============================
mongoose
  .connect("mongodb://127.0.0.1:27017/hospitalDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// =============================
// USER MODEL
// =============================
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true }, // doctor or patient
});

const User = mongoose.model("User", userSchema);

// =============================
// PRESCRIPTION MODEL
// =============================
const prescriptionSchema = new mongoose.Schema({
  patientEmail: { type: String, required: true },
  doctorName: { type: String, required: true },
  medicines: { type: String, required: true },
  notes: { type: String },
  date: {
    type: Date,
    default: Date.now,
  },
});

const Prescription = mongoose.model("Prescription", prescriptionSchema);

// ======================================================
// REGISTER ROUTE
// ======================================================
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const newUser = new User({ name, email, password, role });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// LOGIN ROUTE
// ======================================================
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || user.password !== password) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.json({
      message: "Login successful",
      role: user.role,
      email: user.email,
      name: user.name,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// DOCTOR ADDS PRESCRIPTION
// ======================================================
app.post("/api/prescriptions", async (req, res) => {
  try {
    const { patientEmail, doctorName, medicines, notes } = req.body;

    if (!patientEmail || !doctorName || !medicines) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newPrescription = new Prescription({
      patientEmail,
      doctorName,
      medicines,
      notes,
    });

    await newPrescription.save();

    res.status(201).json(newPrescription);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// GET PRESCRIPTIONS (PATIENT)
// ======================================================
app.get("/api/prescriptions/:email", async (req, res) => {
  try {
    const prescriptions = await Prescription.find({
      patientEmail: req.params.email,
    }).sort({ date: -1 }); // newest first

    res.json(prescriptions);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// UPDATE PRESCRIPTION
// ======================================================
app.put("/api/prescriptions/:id", async (req, res) => {
  try {
    const { medicines, notes } = req.body;

    const updatedPrescription = await Prescription.findByIdAndUpdate(
      req.params.id,
      { medicines, notes },
      { new: true }
    );

    if (!updatedPrescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    res.json(updatedPrescription);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// DELETE PRESCRIPTION
// ======================================================
app.delete("/api/prescriptions/:id", async (req, res) => {
  try {
    const deletedPrescription = await Prescription.findByIdAndDelete(
      req.params.id
    );

    if (!deletedPrescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    res.json({ message: "Prescription deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// PATIENT DASHBOARD STATS
// ======================================================
app.get("/api/patient/dashboard/:email", async (req, res) => {
  try {
    const email = req.params.email;

    const prescriptionCount = await Prescription.countDocuments({
      patientEmail: email,
    });

    res.json({
      appointments: 0,
      records: 0,
      prescriptions: prescriptionCount,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// DOCTOR DASHBOARD STATS
// ======================================================
app.get("/api/doctor/dashboard/:name", async (req, res) => {
  try {
    const doctorName = req.params.name;

    const prescriptionCount = await Prescription.countDocuments({
      doctorName: doctorName,
    });

    res.json({
      patients: 0,
      appointments: 0,
      prescriptions: prescriptionCount,
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ======================================================
// START SERVER
// ======================================================
app.listen(5000, () => {
  console.log("Server running on port 5000");
});