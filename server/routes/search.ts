import { Router, Request, Response } from "express";
import { z } from "zod";
import { searchTranscripts, getSearchSuggestions } from "../services/search";

const router = Router();

// Schema validation
const searchQuerySchema = z.object({
  query: z.string().min(1).max(500),
  limit: z.number().int().min(1).max(100).optional().default(50),
  offset: z.number().int().min(0).optional().default(0),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  minSpeakers: z.number().int().min(1).optional(),
  maxSpeakers: z.number().int().optional(),
  sentiment: z.enum(["positive", "neutral", "negative"]).optional(),
});

/**
 * POST /api/search
 * Search across all transcripts and analyses
 */
router.post("/", async (req: Request, res: Response) => {
  try {
    const validation = searchQuerySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: "Invalid request data", details: validation.error });
    }

    const { query, limit, offset, startDate, endDate, minSpeakers, maxSpeakers, sentiment } = validation.data;

    const results = await searchTranscripts({
      query,
      limit,
      offset,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      minSpeakers,
      maxSpeakers,
      sentiment,
    });

    res.json({
      query,
      resultCount: results.length,
      results,
    });
  } catch (error) {
    console.error("Search error:", error);
    res.status(500).json({ error: "Search failed" });
  }
});

/**
 * GET /api/search/suggestions
 * Get search suggestions based on partial query
 */
router.get("/suggestions", async (req: Request, res: Response) => {
  try {
    const { q, limit } = req.query;

    if (!q || typeof q !== "string") {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    const suggestions = await getSearchSuggestions(q, limit ? parseInt(limit as string) : 10);

    res.json({
      query: q,
      suggestions,
    });
  } catch (error) {
    console.error("Suggestions error:", error);
    res.status(500).json({ error: "Failed to get suggestions" });
  }
});

export default router;
