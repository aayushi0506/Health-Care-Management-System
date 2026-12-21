// Appointment time slots.
// Doctors work on certain weekdays between a start and end time (clinic local time).
// Every appointment takes SLOT_MINUTES. Times are computed in the clinic's timezone,
// which is set by CLINIC_UTC_OFFSET_MINUTES (default 330 = India, UTC+5:30).

const SLOT_MINUTES = 30;
const SLOT_MS = SLOT_MINUTES * 60 * 1000;
const OFFSET_MIN = Number.isFinite(Number(process.env.CLINIC_UTC_OFFSET_MINUTES))
  ? Number(process.env.CLINIC_UTC_OFFSET_MINUTES)
  : 330;

// Used for doctors who have not set their hours yet (Mon-Sat, 9 to 5)
const DEFAULT_AVAILABILITY = { workDays: [1, 2, 3, 4, 5, 6], startTime: "09:00", endTime: "17:00" };

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

function getAvailability(doctor) {
  const a = doctor && doctor.availability;
  if (a && Array.isArray(a.workDays) && a.workDays.length && a.startTime && a.endTime) {
    return { workDays: [...a.workDays], startTime: a.startTime, endTime: a.endTime };
  }
  return { ...DEFAULT_AVAILABILITY };
}

// Validates doctor-supplied hours. Returns { value } or { error }.
function parseAvailability(body) {
  const { workDays, startTime, endTime } = body || {};
  if (
    !Array.isArray(workDays) ||
    !workDays.length ||
    !workDays.every((d) => Number.isInteger(d) && d >= 0 && d <= 6)
  ) {
    return { error: "Choose at least one working day" };
  }
  if (typeof startTime !== "string" || !TIME_RE.test(startTime) || typeof endTime !== "string" || !TIME_RE.test(endTime)) {
    return { error: "Enter valid start and end times" };
  }
  if (toMinutes(endTime) - toMinutes(startTime) < SLOT_MINUTES) {
    return { error: `Working hours must be at least ${SLOT_MINUTES} minutes long` };
  }
  return { value: { workDays: [...new Set(workDays)].sort((a, b) => a - b), startTime, endTime } };
}

// All slot start times (as Dates) on a clinic-local day "YYYY-MM-DD".
// Returns null if the date text is not a real date.
function slotStarts(dateStr, availability) {
  if (typeof dateStr !== "string" || !DATE_RE.test(dateStr)) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const midnight = new Date(Date.UTC(y, m - 1, d));
  if (midnight.getUTCFullYear() !== y || midnight.getUTCMonth() !== m - 1 || midnight.getUTCDate() !== d) {
    return null;
  }
  if (!availability.workDays.includes(midnight.getUTCDay())) return [];

  const out = [];
  const end = toMinutes(availability.endTime);
  for (let t = toMinutes(availability.startTime); t + SLOT_MINUTES <= end; t += SLOT_MINUTES) {
    out.push(new Date(midnight.getTime() + t * 60000 - OFFSET_MIN * 60000));
  }
  return out;
}

// The clinic-local calendar date ("YYYY-MM-DD") of an instant
function clinicDateOf(date) {
  return new Date(date.getTime() + OFFSET_MIN * 60000).toISOString().slice(0, 10);
}

module.exports = {
  SLOT_MINUTES,
  SLOT_MS,
  DEFAULT_AVAILABILITY,
  getAvailability,
  parseAvailability,
  slotStarts,
  clinicDateOf,
};
