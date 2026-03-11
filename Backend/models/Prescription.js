import mongoose from "mongoose";

const prescriptionSchema = new mongoose.Schema({
  patientEmail: { type: String, required: true },
  doctorName: { type: String, required: true },
  medicines: { type: String, required: true },
  notes: { type: String },
  date: { type: Date, default: Date.now }
});

export default mongoose.model("Prescription", prescriptionSchema);