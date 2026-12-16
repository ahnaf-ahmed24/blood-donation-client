import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { DonorResult } from "@/types";

/**
 * Exports the donor search results as a PDF (optional challenge task).
 * Uses jspdf + jspdf-autotable so the table keeps its column alignment.
 */
export function exportDonorsPdf(
  donors: DonorResult[],
  criteria: Record<string, string>
): void {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  // header
  doc.setFillColor(220, 38, 38);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 58, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("LifeLink – Blood Donor Search Results", 40, 30);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Generated ${new Date().toLocaleString()} · ${donors.length} donor(s)`,
    40,
    46
  );

  const activeCriteria = Object.entries(criteria)
    .filter(([, value]) => value)
    .map(([key, value]) => `${key}: ${value}`)
    .join("  |  ");

  doc.setTextColor(60, 60, 60);
  doc.setFontSize(10);
  doc.text(`Search criteria → ${activeCriteria || "none"}`, 40, 78);

  autoTable(doc, {
    startY: 92,
    head: [["#", "Name", "Email", "Blood group", "District", "Upazila", "Role"]],
    body: donors.map((donor, index) => [
      String(index + 1),
      donor.name,
      donor.email,
      donor.bloodGroup,
      donor.district,
      donor.upazila,
      donor.role,
    ]),
    styles: { font: "helvetica", fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: [220, 38, 38], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 40, right: 40 },
  });

  doc.save(`lifelink-donors-${Date.now()}.pdf`);
}

export default exportDonorsPdf;
