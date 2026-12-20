import { jsPDF } from "jspdf";
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import type { ActionItem, KeyPoint, TranscriptSummary } from "../../types/index.ts";
import { formatDuration } from "../utils.ts";

export interface ExportableTranscript {
  title: string;
  language: string;
  duration: number;
  createdAt: string;
  transcriptionText: string;
  correctedText?: string | null;
  summary: TranscriptSummary | null;
  keyPoints: KeyPoint[];
  actionItems: ActionItem[];
}

function buildSafeFileBase(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "voxnote-transcript"
  );
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

/**
 * Formats a transcript and its AI insights into a clean plain-text document.
 */
export function formatTranscriptAsTxt(data: ExportableTranscript): string {
  const lines: string[] = [
    data.title,
    `Language: ${data.language.toUpperCase()} | Duration: ${formatDuration(
      data.duration
    )} | Date: ${new Date(data.createdAt).toLocaleDateString("en-US")}`,
    "",
    "=== TRANSCRIPT ===",
    data.transcriptionText,
  ];

  if (data.correctedText) {
    lines.push("", "=== CORRECTED ALTERNATIVE ===", data.correctedText);
  }

  if (data.summary) {
    lines.push(
      "",
      "=== AI SUMMARY ===",
      data.summary.shortSummary,
      "",
      data.summary.detailedSummary
    );
    if (data.summary.mainTopics.length > 0) {
      lines.push(`Topics: ${data.summary.mainTopics.join(", ")}`);
    }
  }

  if (data.keyPoints.length > 0) {
    lines.push("", "=== KEY POINTS ===");
    for (const kp of data.keyPoints) {
      lines.push(`- ${kp.title}: ${kp.description}`);
    }
  }

  if (data.actionItems.length > 0) {
    lines.push("", "=== ACTION ITEMS ===");
    for (const item of data.actionItems) {
      const meta = [
        `Assignee: ${item.assignee ?? "Unassigned"}`,
        `Deadline: ${item.deadline ?? "Not specified"}`,
        item.priority ? `Priority: ${item.priority}` : null,
      ]
        .filter(Boolean)
        .join(" | ");
      lines.push(`- ${item.task} (${meta})`);
    }
  }

  return lines.join("\n");
}

export function exportTranscriptAsTxt(data: ExportableTranscript) {
  const content = formatTranscriptAsTxt(data);
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  triggerDownload(blob, `${buildSafeFileBase(data.title)}.txt`);
}

export function exportTranscriptAsPdf(data: ExportableTranscript) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 48;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  const pageHeight = doc.internal.pageSize.getHeight();
  let y = 56;

  const ensureSpace = (needed = 20) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (heading: string) => {
    ensureSpace(32);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(heading, margin, y);
    y += 18;
  };

  const addParagraph = (text: string, fontSize = 10.5) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(fontSize);
    const wrapped = doc.splitTextToSize(text, maxWidth) as string[];
    for (const line of wrapped) {
      ensureSpace(16);
      doc.text(line, margin, y);
      y += 15;
    }
    y += 8;
  };

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(data.title, maxWidth) as string[];
  for (const line of titleLines) {
    doc.text(line, margin, y);
    y += 22;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(100);
  doc.text(
    `Language: ${data.language.toUpperCase()}  |  Duration: ${formatDuration(
      data.duration
    )}  |  Created: ${new Date(data.createdAt).toLocaleDateString("en-US")}`,
    margin,
    y
  );
  doc.setTextColor(20);
  y += 24;

  addHeading("Transcript");
  addParagraph(data.transcriptionText);

  if (data.correctedText) {
    addHeading("Corrected Alternative");
    addParagraph(data.correctedText);
  }

  if (data.summary) {
    addHeading("AI Summary");
    addParagraph(data.summary.shortSummary);
    addParagraph(data.summary.detailedSummary);
  }

  if (data.keyPoints.length > 0) {
    addHeading("Key Points");
    for (const kp of data.keyPoints) {
      addParagraph(`• ${kp.title}: ${kp.description}`);
    }
  }

  if (data.actionItems.length > 0) {
    addHeading("Action Items");
    for (const item of data.actionItems) {
      addParagraph(
        `• ${item.task} (Assignee: ${item.assignee ?? "Unassigned"}, Deadline: ${
          item.deadline ?? "Not specified"
        })`
      );
    }
  }

  doc.save(`${buildSafeFileBase(data.title)}.pdf`);
}

export async function exportTranscriptAsDocx(data: ExportableTranscript) {
  const children: Paragraph[] = [
    new Paragraph({
      text: data.title,
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: `Language: ${data.language.toUpperCase()} | Duration: ${formatDuration(
            data.duration
          )} | Date: ${new Date(data.createdAt).toLocaleDateString("en-US")}`,
          color: "64748B",
          size: 20,
        }),
      ],
      spacing: { after: 240 },
    }),
    new Paragraph({
      text: "Transcript",
      heading: HeadingLevel.HEADING_2,
    }),
    new Paragraph({
      text: data.transcriptionText,
      spacing: { after: 200 },
    }),
  ];

  if (data.correctedText) {
    children.push(
      new Paragraph({
        text: "Corrected Alternative",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({
        text: data.correctedText,
        spacing: { after: 200 },
      })
    );
  }

  if (data.summary) {
    children.push(
      new Paragraph({
        text: "AI Summary",
        heading: HeadingLevel.HEADING_2,
      }),
      new Paragraph({
        text: data.summary.shortSummary,
        spacing: { after: 120 },
      }),
      new Paragraph({
        text: data.summary.detailedSummary,
        spacing: { after: 200 },
      })
    );
  }

  if (data.keyPoints.length > 0) {
    children.push(
      new Paragraph({
        text: "Key Points",
        heading: HeadingLevel.HEADING_2,
      })
    );
    for (const kp of data.keyPoints) {
      children.push(
        new Paragraph({
          text: `${kp.title}: ${kp.description}`,
          bullet: { level: 0 },
        })
      );
    }
  }

  if (data.actionItems.length > 0) {
    children.push(
      new Paragraph({
        text: "Action Items",
        heading: HeadingLevel.HEADING_2,
      })
    );
    for (const item of data.actionItems) {
      children.push(
        new Paragraph({
          text: `${item.task} (Assignee: ${
            item.assignee ?? "Unassigned"
          }, Deadline: ${item.deadline ?? "Not specified"})`,
          bullet: { level: 0 },
        })
      );
    }
  }

  const docx = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(docx);
  triggerDownload(blob, `${buildSafeFileBase(data.title)}.docx`);
}
