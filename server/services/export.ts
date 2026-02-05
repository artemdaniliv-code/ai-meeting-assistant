import { getDb } from "../db";
import { eq } from "drizzle-orm";
import { recordings, transcripts, analyses } from "../../drizzle/schema";

export interface ExportData {
  title: string;
  date: string;
  duration: string;
  speakerCount: number;
  language: string;
  transcript: string;
  summary?: string;
  keyPoints?: string[];
  actionItems?: Array<{ item: string; assignedTo?: string }>;
}

/**
 * Get all data for a recording to export
 */
export async function getRecordingExportData(recordingId: number): Promise<ExportData | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    // Get recording
    const recordingData = await db.select().from(recordings).where(eq(recordings.id, recordingId));

    if (recordingData.length === 0) {
      return null;
    }

    const recording = recordingData[0];

    // Get transcript
    const transcriptData = await db.select().from(transcripts).where(eq(transcripts.recordingId, recordingId));

    if (transcriptData.length === 0) {
      return null;
    }

    const transcript = transcriptData[0];

    // Get analysis
    const analysisData = await db.select().from(analyses).where(eq(analyses.id, transcript.id));

    const analysis = analysisData.length > 0 ? analysisData[0] : null;

    // Format duration
    const hours = Math.floor(recording.duration / 3600);
    const minutes = Math.floor((recording.duration % 3600) / 60);
    const seconds = recording.duration % 60;
    const durationStr =
      hours > 0
        ? `${hours}h ${minutes}m ${seconds}s`
        : minutes > 0
          ? `${minutes}m ${seconds}s`
          : `${seconds}s`;

    // Parse key points and action items
    let keyPoints: string[] = [];
    let actionItems: Array<{ item: string; assignedTo?: string }> = [];

    if (analysis) {
      try {
        keyPoints = JSON.parse(analysis.keyPoints || "[]");
      } catch (e) {
        console.warn("Failed to parse key points:", e);
      }

      try {
        actionItems = JSON.parse(analysis.actionItems || "[]");
      } catch (e) {
        console.warn("Failed to parse action items:", e);
      }
    }

    return {
      title: recording.title,
      date: new Date(recording.createdAt).toLocaleString(),
      duration: durationStr,
      speakerCount: recording.speakerCount,
      language: recording.detectedLanguage || "Unknown",
      transcript: transcript.translatedTranscript || transcript.rawTranscript,
      summary: analysis?.summary,
      keyPoints,
      actionItems,
    };
  } catch (error) {
    console.error("Failed to get export data:", error);
    return null;
  }
}

/**
 * Generate plain text export
 */
export function generateTextExport(data: ExportData): string {
  let text = "";

  text += `MEETING TRANSCRIPT & ANALYSIS\n`;
  text += `${"=".repeat(80)}\n\n`;

  text += `Title: ${data.title}\n`;
  text += `Date: ${data.date}\n`;
  text += `Duration: ${data.duration}\n`;
  text += `Speakers: ${data.speakerCount}\n`;
  text += `Language: ${data.language}\n`;
  text += `\n`;

  if (data.summary) {
    text += `SUMMARY\n`;
    text += `${"-".repeat(80)}\n`;
    text += `${data.summary}\n\n`;
  }

  if (data.keyPoints && data.keyPoints.length > 0) {
    text += `KEY POINTS\n`;
    text += `${"-".repeat(80)}\n`;
    for (const point of data.keyPoints) {
      text += `• ${point}\n`;
    }
    text += `\n`;
  }

  if (data.actionItems && data.actionItems.length > 0) {
    text += `ACTION ITEMS\n`;
    text += `${"-".repeat(80)}\n`;
    for (const item of data.actionItems) {
      const assignee = item.assignedTo ? ` (${item.assignedTo})` : "";
      text += `☐ ${item.item}${assignee}\n`;
    }
    text += `\n`;
  }

  text += `FULL TRANSCRIPT\n`;
  text += `${"-".repeat(80)}\n`;
  text += `${data.transcript}\n`;

  return text;
}

/**
 * Generate HTML for PDF export
 */
export function generateHtmlForPdf(data: ExportData): string {
  const htmlEscape = (str: string) => {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  };

  let html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px;
    }
    h1 {
      color: #0a7ea4;
      border-bottom: 3px solid #0a7ea4;
      padding-bottom: 10px;
      margin-top: 30px;
      margin-bottom: 15px;
    }
    .metadata {
      background-color: #f5f5f5;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .metadata-item {
      margin: 8px 0;
    }
    .metadata-label {
      font-weight: bold;
      color: #0a7ea4;
    }
    .summary {
      background-color: #e6f4fe;
      padding: 15px;
      border-left: 4px solid #0a7ea4;
      margin: 15px 0;
      border-radius: 4px;
    }
    ul {
      margin: 10px 0;
      padding-left: 20px;
    }
    li {
      margin: 8px 0;
    }
    .action-item {
      background-color: #fff3cd;
      padding: 10px;
      margin: 8px 0;
      border-radius: 4px;
      border-left: 4px solid #ffc107;
    }
    .transcript {
      background-color: #f9f9f9;
      padding: 15px;
      border-radius: 4px;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      white-space: pre-wrap;
      word-wrap: break-word;
    }
  </style>
</head>
<body>
  <h1>Meeting Transcript & Analysis</h1>
  
  <div class="metadata">
    <div class="metadata-item">
      <span class="metadata-label">Title:</span> ${htmlEscape(data.title)}
    </div>
    <div class="metadata-item">
      <span class="metadata-label">Date:</span> ${htmlEscape(data.date)}
    </div>
    <div class="metadata-item">
      <span class="metadata-label">Duration:</span> ${htmlEscape(data.duration)}
    </div>
    <div class="metadata-item">
      <span class="metadata-label">Speakers:</span> ${data.speakerCount}
    </div>
    <div class="metadata-item">
      <span class="metadata-label">Language:</span> ${htmlEscape(data.language)}
    </div>
  </div>
`;

  if (data.summary) {
    html += `
  <h1>Summary</h1>
  <div class="summary">
    ${htmlEscape(data.summary)}
  </div>
`;
  }

  if (data.keyPoints && data.keyPoints.length > 0) {
    html += `
  <h1>Key Points</h1>
  <ul>
`;
    for (const point of data.keyPoints) {
      html += `    <li>${htmlEscape(point)}</li>\n`;
    }
    html += `  </ul>\n`;
  }

  if (data.actionItems && data.actionItems.length > 0) {
    html += `
  <h1>Action Items</h1>
`;
    for (const item of data.actionItems) {
      const assignee = item.assignedTo ? ` <strong>(${htmlEscape(item.assignedTo)})</strong>` : "";
      html += `  <div class="action-item">☐ ${htmlEscape(item.item)}${assignee}</div>\n`;
    }
  }

  html += `
  <h1>Full Transcript</h1>
  <div class="transcript">${htmlEscape(data.transcript)}</div>
</body>
</html>
`;

  return html;
}

/**
 * Extract action items as plain text (for clipboard)
 */
export function getActionItemsAsText(actionItems: Array<{ item: string; assignedTo?: string }>): string {
  return actionItems.map((item) => `☐ ${item.item}${item.assignedTo ? ` (${item.assignedTo})` : ""}`).join("\n");
}
