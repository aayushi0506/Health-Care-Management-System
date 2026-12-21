const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    // "doctor": written by a doctor on this system. "patient": added by the patient
    // from a previous visit (may be from a doctor who is not on this system).
    source: { type: String, enum: ["doctor", "patient"], default: "doctor" },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      required: function () {
        return this.source !== "patient";
      },
    },
    doctorName: { type: String, trim: true, maxlength: 100, required: true },
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    patientEmail: { type: String, required: true, lowercase: true },
    medicines: { type: String, required: true, trim: true, maxlength: 2000 },
    notes: { type: String, trim: true, maxlength: 2000, default: "" },
    // Date of the visit, for prescriptions the patient adds. Doctor-written ones use createdAt.
    prescribedOn: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Prescription", prescriptionSchema);
