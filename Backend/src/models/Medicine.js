const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    // lower-cased name, used to prevent duplicates regardless of capitalisation
    nameKey: { type: String, required: true, unique: true },
    genericName: { type: String, trim: true, maxlength: 100, default: "" },
    category: { type: String, trim: true, maxlength: 60, default: "" },
    stock: { type: Number, required: true, min: 0, default: 0 },
    requiresPrescription: { type: Boolean, default: false },
  },
  { timestamps: true }
);

medicineSchema.pre("validate", function () {
  if (this.name) this.nameKey = this.name.trim().toLowerCase();
});

module.exports = mongoose.model("Medicine", medicineSchema);
