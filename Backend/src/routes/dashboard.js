const router = require("express").Router();
const Prescription = require("../models/Prescription");
const { requireAuth } = require("../middleware/auth");

// One endpoint for both roles; stats are derived from the logged-in user
router.get("/", requireAuth, async (req, res) => {
  if (req.user.role === "doctor") {
    const [prescriptions, patients] = await Promise.all([
      Prescription.countDocuments({ doctor: req.user.id }),
      Prescription.distinct("patient", { doctor: req.user.id }),
    ]);
    return res.json({ patients: patients.length, appointments: 0, records: 0, prescriptions });
  }
  const prescriptions = await Prescription.countDocuments({ patient: req.user.id });
  res.json({ appointments: 0, records: 0, prescriptions });
});

module.exports = router;
