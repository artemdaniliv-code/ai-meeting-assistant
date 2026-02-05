import { Router, Request, Response } from "express";
import { z } from "zod";
import { addTag, getTags, removeTag, setSpeakerName, getSpeakerNames, cacheRecordingData, getCachedRecordingData } from "../db-helpers";

const router = Router();

// ============ TAGS ============

const addTagSchema = z.object({
  recordingId: z.number().int().positive(),
  tag: z.string().min(1).max(100),
});

/**
 * POST /api/metadata/tags
 * Add a tag to a recording
 */
router.post("/tags", async (req: Request, res: Response) => {
  try {
    const validation = addTagSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: "Invalid request data", details: validation.error });
    }

    const { recordingId, tag } = validation.data;
    const tagId = await addTag(recordingId, tag);

    res.json({ tagId, tag });
  } catch (error) {
    console.error("Add tag error:", error);
    res.status(500).json({ error: "Failed to add tag" });
  }
});

/**
 * GET /api/metadata/tags/:recordingId
 * Get all tags for a recording
 */
router.get("/tags/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const recordingTags = await getTags(recordingId);
    res.json({ recordingId, tags: recordingTags });
  } catch (error) {
    console.error("Get tags error:", error);
    res.status(500).json({ error: "Failed to get tags" });
  }
});

const removeTagSchema = z.object({
  recordingId: z.number().int().positive(),
  tag: z.string().min(1).max(100),
});

/**
 * DELETE /api/metadata/tags
 * Remove a tag from a recording
 */
router.delete("/tags/:recordingId/:tag", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    const tag = req.params.tag;

    if (isNaN(recordingId) || !tag) {
      return res.status(400).json({ error: "Invalid recording ID or tag" });
    }

    await removeTag(recordingId, tag);

    res.json({ success: true, message: "Tag removed" });
  } catch (error) {
    console.error("Remove tag error:", error);
    res.status(500).json({ error: "Failed to remove tag" });
  }
});

// ============ SPEAKER NAMES ============

const setSpeakerNameSchema = z.object({
  recordingId: z.number().int().positive(),
  speakerId: z.string().min(1),
  customName: z.string().min(1).max(255),
});

/**
 * POST /api/metadata/speaker-names
 * Set a custom name for a speaker
 */
router.post("/speaker-names", async (req: Request, res: Response) => {
  try {
    const validation = setSpeakerNameSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: "Invalid request data", details: validation.error });
    }

    const { recordingId, speakerId, customName } = validation.data;
    const id = await setSpeakerName(recordingId, speakerId, customName);

    res.json({ id, speakerId, customName });
  } catch (error) {
    console.error("Set speaker name error:", error);
    res.status(500).json({ error: "Failed to set speaker name" });
  }
});

/**
 * GET /api/metadata/speaker-names/:recordingId
 * Get all custom speaker names for a recording
 */
router.get("/speaker-names/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const speakerNameMap = await getSpeakerNames(recordingId);
    res.json({ recordingId, speakerNames: speakerNameMap });
  } catch (error) {
    console.error("Get speaker names error:", error);
    res.status(500).json({ error: "Failed to get speaker names" });
  }
});

// ============ OFFLINE CACHE ============

const cacheDataSchema = z.object({
  recordingId: z.number().int().positive(),
  transcriptId: z.number().int().positive(),
  analysisId: z.number().int().positive(),
  cachedData: z.record(z.string(), z.any()),
});

/**
 * POST /api/metadata/cache
 * Cache recording data for offline access
 */
router.post("/cache", async (req: Request, res: Response) => {
  try {
    const validation = cacheDataSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: "Invalid request data", details: validation.error });
    }

    const { recordingId, transcriptId, analysisId, cachedData } = validation.data;
    const cacheId = await cacheRecordingData(recordingId, transcriptId, analysisId, cachedData);

    res.json({ cacheId, message: "Data cached successfully" });
  } catch (error) {
    console.error("Cache data error:", error);
    res.status(500).json({ error: "Failed to cache data" });
  }
});

/**
 * GET /api/metadata/cache/:recordingId
 * Get cached data for a recording
 */
router.get("/cache/:recordingId", async (req: Request, res: Response) => {
  try {
    const recordingId = parseInt(req.params.recordingId);
    if (isNaN(recordingId)) {
      return res.status(400).json({ error: "Invalid recording ID" });
    }

    const cachedData = await getCachedRecordingData(recordingId);
    if (!cachedData) {
      return res.status(404).json({ error: "No cached data found" });
    }

    res.json({ recordingId, cachedData });
  } catch (error) {
    console.error("Get cache error:", error);
    res.status(500).json({ error: "Failed to get cached data" });
  }
});

export default router;
