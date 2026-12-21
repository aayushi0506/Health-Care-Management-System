const mongoose = require("mongoose");
const { SPECIALIZATIONS } = require("../data/specializations");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: { type: String, enum: ["doctor", "patient"], required: true },
    // Only set for doctors
    specialization: { type: String, enum: SPECIALIZATIONS },
    // Only set for doctors who have chosen their working hours (see utils/slots.js)
    availability: {
      workDays: { type: [Number], default: undefined },
      startTime: { type: String },
      endTime: { type: String },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
