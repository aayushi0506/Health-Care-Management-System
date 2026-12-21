// Doctor specializations shown at registration and in the patient's doctor filter.
// Keep in sync with Frontend/src/specializations.js
const SPECIALIZATIONS = [
  "General Physician",
  "Cardiologist",
  "Neurologist",
  "Dermatologist",
  "Pediatrician",
  "Orthopedic",
  "Gynecologist",
  "Psychiatrist",
  "ENT Specialist",
  "Ophthalmologist",
  "Dentist",
  "Urologist",
  "Gastroenterologist",
  "Pulmonologist",
  "Endocrinologist",
  "Oncologist",
  "Other",
];

const DEFAULT_SPECIALIZATION = "General Physician";

module.exports = { SPECIALIZATIONS, DEFAULT_SPECIALIZATION };
