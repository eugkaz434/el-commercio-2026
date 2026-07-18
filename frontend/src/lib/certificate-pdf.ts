import { jsPDF } from "jspdf";

/**
 * Draws an A4-landscape certificate in the fest's navy/gold identity and
 * triggers a download. Pure client-side — no server, no cost.
 */
export function downloadCertificatePdf({
  name,
  detail,
  eventTitle,
  certType,
  registrationId,
}: {
  name: string;
  detail: string;
  eventTitle: string;
  certType: "participation" | "winner" | "runner-up";
  registrationId: string;
}) {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = 297;
  const H = 210;

  // Navy field + double gold frame
  doc.setFillColor(8, 18, 41);
  doc.rect(0, 0, W, H, "F");
  doc.setDrawColor(251, 191, 36);
  doc.setLineWidth(1.2);
  doc.rect(10, 10, W - 20, H - 20);
  doc.setLineWidth(0.3);
  doc.rect(13, 13, W - 26, H - 26);

  // Header
  doc.setTextColor(209, 213, 219);
  doc.setFont("courier", "normal");
  doc.setFontSize(10);
  doc.text("CHAVARA PUBLIC SCHOOL, PALA", W / 2, 30, { align: "center" });

  doc.setTextColor(251, 191, 36);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(34);
  doc.text("EL COMMERCIO 2026", W / 2, 45, { align: "center" });

  doc.setTextColor(209, 213, 219);
  doc.setFont("courier", "normal");
  doc.setFontSize(9);
  const heading =
    certType === "participation"
      ? "CERTIFICATE OF PARTICIPATION"
      : certType === "winner"
        ? "CERTIFICATE OF MERIT — FIRST PLACE"
        : "CERTIFICATE OF MERIT — RUNNER UP";
  doc.text(heading, W / 2, 58, { align: "center" });

  // Body
  doc.setTextColor(232, 237, 247);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text("This certifies that", W / 2, 78, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bolditalic");
  doc.setFontSize(30);
  doc.text(name, W / 2, 93, { align: "center" });

  doc.setDrawColor(96, 165, 250);
  doc.setLineWidth(0.4);
  const nameWidth = Math.min(doc.getTextWidth(name) + 20, 200);
  doc.line(W / 2 - nameWidth / 2, 97, W / 2 + nameWidth / 2, 97);

  doc.setTextColor(209, 213, 219);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(detail, W / 2, 105, { align: "center" });

  const action =
    certType === "participation"
      ? "participated in"
      : certType === "winner"
        ? "secured first place in"
        : "secured second place in";
  doc.text(action, W / 2, 120, { align: "center" });

  doc.setTextColor(251, 191, 36);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(eventTitle, W / 2, 130, { align: "center" });

  doc.setTextColor(209, 213, 219);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(
    "at the annual commerce fest held on January 22–23, 2026.",
    W / 2,
    140,
    { align: "center" }
  );

  // Footer: signatures + verification ID
  doc.setDrawColor(209, 213, 219);
  doc.setLineWidth(0.3);
  doc.line(40, 175, 95, 175);
  doc.line(W - 95, 175, W - 40, 175);
  doc.setFontSize(9);
  doc.text("Principal", 67.5, 181, { align: "center" });
  doc.text("Fest Coordinator", W - 67.5, 181, { align: "center" });

  doc.setFont("courier", "normal");
  doc.setFontSize(8);
  doc.setTextColor(143, 163, 196);
  doc.text(
    `Verify: ${registrationId} · elcommercio · Chavara Public School, Pala`,
    W / 2,
    192,
    { align: "center" }
  );

  doc.save(`${registrationId}-${certType}.pdf`);
}
