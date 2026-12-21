// Builds a prescription PDF in the browser. jsPDF is loaded only when someone clicks Download.

// The built-in PDF fonts only cover Latin characters, so swap fancy punctuation and replace the rest
const latin = (text = "") =>
  Array.from(
    String(text)
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[–—]/g, "-")
      .replace(/…/g, "...")
  )
    .map((ch) => {
      const c = ch.charCodeAt(0);
      return c === 10 || (c >= 32 && c <= 126) || (c >= 160 && c <= 255) ? ch : "?";
    })
    .join("");

export async function downloadPrescriptionPdf({ doctorName, patientName, patientEmail, dateText, medicines, notes, byPatient }) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const W = 210;
  const M = 18; // margin
  let y = 0;

  const ensure = (h) => {
    if (y + h > 280) {
      doc.addPage();
      y = 20;
    }
  };
  const label = (text) => {
    ensure(8);
    doc.setFont("helvetica", "bold").setFontSize(10).setTextColor(90, 110, 109);
    doc.text(text.toUpperCase(), M, y);
    y += 6;
  };
  const body = (text, size = 12) => {
    doc.setFont("helvetica", "normal").setFontSize(size).setTextColor(16, 48, 47);
    for (const line of doc.splitTextToSize(latin(text), W - M * 2)) {
      ensure(7);
      doc.text(line, M, y);
      y += 6.2;
    }
  };

  // Header band
  doc.setFillColor(16, 48, 47).rect(0, 0, W, 32, "F");
  doc.setTextColor(255, 255, 255).setFont("helvetica", "bold").setFontSize(20);
  doc.text("Harmony Medical Centre", M, 15);
  doc.setFont("helvetica", "normal").setFontSize(11);
  doc.text("Prescription", M, 24);

  y = 46;
  label("Doctor");
  body(byPatient ? doctorName : `Dr. ${doctorName}`);
  y += 3;
  label("Patient");
  body(patientEmail ? `${patientName} (${patientEmail})` : patientName);
  y += 3;
  label("Date");
  body(dateText);
  y += 5;

  doc.setDrawColor(200, 215, 214).line(M, y, W - M, y);
  y += 9;

  label("Medicines");
  body(medicines);
  if (notes) {
    y += 5;
    label("Notes");
    body(notes);
  }

  // Footer on every page
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(110, 130, 129);
    const note = byPatient
      ? "Added by the patient from a previous visit. Not issued by Harmony Medical Centre."
      : "Issued through Harmony Medical Centre. Follow your doctor's instructions.";
    doc.text(note, M, 287);
    doc.text(`Page ${i} of ${pages}`, W - M, 287, { align: "right" });
  }

  const safe = (dateText || "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  doc.save(`prescription-${safe || "download"}.pdf`);
}
