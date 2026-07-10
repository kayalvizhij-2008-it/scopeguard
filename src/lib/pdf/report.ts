"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatINR } from "@/lib/utils";
import type { AnalysisResult } from "@/types";

// Augment jsPDF type to include lastAutoTable from jspdf-autotable plugin
declare module "jspdf" {
  interface jsPDF {
    lastAutoTable: { finalY: number };
  }
}

const BRAND = {
  primary: [15, 76, 58] as [number, number, number],
  secondary: [201, 123, 54] as [number, number, number],
  text: [43, 43, 43] as [number, number, number],
  muted: [107, 114, 128] as [number, number, number],
  light: [248, 246, 241] as [number, number, number],
};

/** Rupee symbol renders inconsistently in jsPDF core fonts; use "Rs." in PDF text. */
function inr(n: number): string {
  return formatINR(n).replace("₹", "Rs. ");
}

export function buildReport(analysis: AnalysisResult): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;

  // Header band
  doc.setFillColor(...BRAND.primary);
  doc.rect(0, 0, pageWidth, 90, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("ScopeGuard", margin, 45);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("Revenue Recovery Report", margin, 66);
  doc.setFontSize(9);
  doc.text(
    new Date(analysis.createdAt).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    pageWidth - margin,
    45,
    { align: "right" }
  );

  let y = 120;
  doc.setTextColor(...BRAND.text);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(analysis.projectName, margin, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...BRAND.muted);
  doc.text(`Client: ${analysis.clientName}`, margin, y + 16);

  // KPI row
  y += 44;
  const kpis = [
    { label: "Recoverable Revenue", value: inr(analysis.totals.recoverableRevenue) },
    { label: "Out-of-Scope Items", value: String(analysis.totals.outOfScopeCount) },
    { label: "AI Confidence", value: `${analysis.totals.averageConfidence}%` },
  ];
  const cardW = (pageWidth - margin * 2 - 20) / 3;
  kpis.forEach((k, i) => {
    const x = margin + i * (cardW + 10);
    doc.setFillColor(...BRAND.light);
    doc.roundedRect(x, y, cardW, 56, 6, 6, "F");
    doc.setTextColor(...BRAND.primary);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(k.value, x + 12, y + 26);
    doc.setTextColor(...BRAND.muted);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(k.label.toUpperCase(), x + 12, y + 44);
  });

  // Executive Summary
  y += 84;
  doc.setTextColor(...BRAND.primary);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Executive Summary", margin, y);
  y += 8;
  doc.setDrawColor(...BRAND.secondary);
  doc.setLineWidth(2);
  doc.line(margin, y, margin + 60, y);
  y += 16;
  doc.setTextColor(...BRAND.text);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(
    analysis.executiveSummary || "No summary available.",
    pageWidth - margin * 2
  );
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 14 + 16;

  // Detected Extra Work table
  doc.setTextColor(...BRAND.primary);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Detected Extra Work", margin, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    head: [["Request", "Scope", "Severity", "Hours", "Value"]],
    body: analysis.requests.map((r) => [
      r.text,
      r.scope.replace(/_/g, " "),
      r.severity,
      String(r.estimatedHours),
      inr(r.estimatedRevenue),
    ]),
    styles: { fontSize: 8, cellPadding: 5, textColor: BRAND.text, valign: "middle" },
    headStyles: { fillColor: BRAND.primary, textColor: [255, 255, 255], fontSize: 8 },
    alternateRowStyles: { fillColor: [250, 248, 244] },
    columnStyles: {
      0: { cellWidth: 210 },
      3: { halign: "center" },
      4: { halign: "right" },
    },
    margin: { left: margin, right: margin },
  });

  // Revenue Recovery + Recommended Actions
  let afterTableY: number = doc.lastAutoTable?.finalY ?? y + 40;
  afterTableY += 28;
  if (afterTableY > doc.internal.pageSize.getHeight() - 160) {
    doc.addPage();
    afterTableY = 60;
  }

  doc.setFillColor(...BRAND.light);
  doc.roundedRect(margin, afterTableY, pageWidth - margin * 2, 50, 6, 6, "F");
  doc.setTextColor(...BRAND.muted);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("TOTAL RECOVERABLE REVENUE", margin + 14, afterTableY + 20);
  doc.setTextColor(...BRAND.primary);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(inr(analysis.totals.recoverableRevenue), margin + 14, afterTableY + 40);

  let recY = afterTableY + 78;
  doc.setTextColor(...BRAND.primary);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("Recommended Actions", margin, recY);
  recY += 18;
  doc.setTextColor(...BRAND.text);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  const actions = [
    "Send the generated change-order email to confirm additional scope with the client.",
    "Clarify any ambiguous requests before starting work to avoid disputes.",
    "Log approved change orders and update the project timeline accordingly.",
  ];
  actions.forEach((a) => {
    const lines = doc.splitTextToSize(`•  ${a}`, pageWidth - margin * 2);
    doc.text(lines, margin, recY);
    recY += lines.length * 14 + 4;
  });

  // Footer on all pages
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(230, 230, 230);
    doc.setLineWidth(0.5);
    doc.line(margin, doc.internal.pageSize.getHeight() - 40, pageWidth - margin, doc.internal.pageSize.getHeight() - 40);
    doc.setTextColor(...BRAND.muted);
    doc.setFontSize(8);
    doc.text("Generated by ScopeGuard", margin, doc.internal.pageSize.getHeight() - 24);
    doc.text(`Page ${i} of ${pageCount}`, pageWidth - margin, doc.internal.pageSize.getHeight() - 24, {
      align: "right",
    });
  }

  return doc;
}

export function downloadReport(analysis: AnalysisResult) {
  try {
    const doc = buildReport(analysis);
    doc.save(`ScopeGuard-${analysis.projectName.replace(/\s+/g, "-")}.pdf`);
  } catch (err) {
    console.error("[PDF] Download failed:", err);
    throw err;
  }
}

export function reportDataUri(analysis: AnalysisResult): string {
  return buildReport(analysis).output("datauristring");
}

/** Returns a base64-encoded PDF string (data URI format) suitable for email attachments. */
export function reportBase64(analysis: AnalysisResult): string {
  return buildReport(analysis).output("datauristring");
}

export function printReport(analysis: AnalysisResult) {
  try {
    const doc = buildReport(analysis);
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);
    const win = window.open(url, "_blank");
    if (win) {
      win.addEventListener("load", () => {
        win.print();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      });
    }
  } catch (err) {
    console.error("[PDF] Print failed:", err);
    throw err;
  }
}
