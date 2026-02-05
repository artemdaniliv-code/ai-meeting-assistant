import { Router, Request, Response } from "express";
import { z } from "zod";
import { getRecordingExportData, generateTextExport, generateHtmlForPdf, getActionItemsAsText } from "../services/export";

const router = Router();

const recordingIdSchema = z.object({
  recordingId: z.number().int().positive(),
});

/**
 * GET /api/export/text/:recordingId
 * Export recording as plain text
 */
router.get("/text/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const exportData = await getRecordingExportData(recordingId);
    if (!exportData) {
      return res.status(404).json({ error: "Recording not found" });
    }

    const textContent = generateTextExport(exportData);

    // Set response headers for download
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${exportData.title.replace(/[^a-z0-9]/gi, "_")}_transcript.txt"`);
    res.send(textContent);
  } catch (error) {
    console.error("Export text error:", error);
    res.status(500).json({ error: "Failed to export as text" });
  }
});

/**
 * GET /api/export/html/:recordingId
 * Export recording as HTML (for PDF conversion)
 */
router.get("/html/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const exportData = await getRecordingExportData(recordingId);
    if (!exportData) {
      return res.status(404).json({ error: "Recording not found" });
    }

    const htmlContent = generateHtmlForPdf(exportData);

    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.send(htmlContent);
  } catch (error) {
    console.error("Export HTML error:", error);
    res.status(500).json({ error: "Failed to export as HTML" });
  }
});

/**
 * GET /api/export/action-items/:recordingId
 * Get action items as plain text (for clipboard)
 */
router.get("/action-items/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const exportData = await getRecordingExportData(recordingId);
    if (!exportData || !exportData.actionItems) {
      return res.status(404).json({ error: "No action items found" });
    }

    const actionItemsText = getActionItemsAsText(exportData.actionItems);

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.send(actionItemsText);
  } catch (error) {
    console.error("Export action items error:", error);
    res.status(500).json({ error: "Failed to export action items" });
  }
});

/**
 * GET /api/export/data/:recordingId
 * Get all export data as JSON
 */
router.get("/data/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const exportData = await getRecordingExportData(recordingId);
    if (!exportData) {
      return res.status(404).json({ error: "Recording not found" });
    }

    res.json(exportData);
  } catch (error) {
    console.error("Export data error:", error);
    res.status(500).json({ error: "Failed to export data" });
  }
});

export default router;
