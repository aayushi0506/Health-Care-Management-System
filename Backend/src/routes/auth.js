const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Appointment = require("../models/Appointment");
const MedicalRecord = require("../models/MedicalRecord");
const Prescription = require("../models/Prescription");
const { jwtSecret } = require("../config/env");
const { requireAuth } = require("../middleware/auth");
const { SPECIALIZATIONS } = require("../data/specializations");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, name: user.name, email: user.email },
    jwtSecret,
    { expiresIn: "1d" }
  );

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  specialization: u.specialization,
});

router.post("/register", async (req, res) => {
  const { name, email, password, role, specialization } = req.body || {};

  if (![name, email, password, role].every((v) => typeof v === "string" && v.trim())) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (!EMAIL_RE.test(email)) return res.status(400).json({ message: "Invalid email address" });
  if (password.length < 8) {
    return res.status(400).json({ message: "Password must be at least 8 characters" });
  }
  if (!["doctor", "patient"].includes(role)) {
    return res.status(400).json({ message: "Role must be doctor or patient" });
  }

  if (role === "doctor" && !SPECIALIZATIONS.includes(specialization)) {
    return res.status(400).json({ message: "Please select your specialization" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ message: "User already exists" });
  }

  const hashed = await bcrypt.hash(password, 12);
  await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashed,
    role,
    ...(role === "doctor" ? { specialization } : {}),
  });
  res.status(201).json({ message: "User registered successfully" });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  // Same message for unknown user / wrong password so emails can't be enumerated
  const valid = user && (await bcrypt.compare(password, user.password));
  if (!valid) return res.status(401).json({ message: "Invalid email or password" });

  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "User no longer exists" });
  res.json({ user: publicUser(user) });
});

// Update own profile: name (everyone) and specialization (doctors).
// Returns a fresh token because the name is stored inside it.
router.patch("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "User no longer exists" });

  const { name, specialization } = req.body || {};
  let nameChanged = false;

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
      return res.status(400).json({ message: "Please enter a name (up to 100 characters)" });
    }
    nameChanged = name.trim() !== user.name;
    user.name = name.trim();
  }
  if (specialization !== undefined) {
    if (user.role !== "doctor") {
      return res.status(400).json({ message: "Only doctors have a specialization" });
    }
    if (!SPECIALIZATIONS.includes(specialization)) {
      return res.status(400).json({ message: "Please select a valid specialization" });
    }
    user.specialization = specialization;
  }
  await user.save();

  // Names are copied onto appointments, records and prescriptions, so keep them in step
  if (nameChanged) {
    const id = user._id;
    if (user.role === "doctor") {
      await Promise.all([
        Appointment.updateMany({ doctor: id }, { doctorName: user.name }),
        MedicalRecord.updateMany({ doctor: id }, { doctorName: user.name }),
        Prescription.updateMany({ doctor: id, source: "doctor" }, { doctorName: user.name }),
      ]);
    } else {
      await Promise.all([
        Appointment.updateMany({ patient: id }, { patientName: user.name }),
        MedicalRecord.updateMany({ patient: id }, { patientName: user.name }),
      ]);
    }
  }

  res.json({ token: signToken(user), user: publicUser(user) });
});

// Change own password. A wrong current password is a 400 (not 401) so the app does not log the person out.
router.put("/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== "string" || typeof newPassword !== "string") {
    return res.status(400).json({ message: "Current and new password are required" });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ message: "New password must be at least 8 characters" });
  }
  if (newPassword === currentPassword) {
    return res.status(400).json({ message: "New password must be different from the current one" });
  }

  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "User no longer exists" });
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }

  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: "Password updated" });
});

module.exports = router;
