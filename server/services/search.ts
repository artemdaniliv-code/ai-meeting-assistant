import { eq, like, and, or, gte, lte } from "drizzle-orm";
import { recordings, transcripts, analyses } from "../../drizzle/schema";
import { getDb } from "../db";

export interface SearchResult {
  recordingId: number;
  recordingTitle: string;
  recordingDate: Date;
  speakerCount: number;
  detectedLanguage?: string;
  matchType: "transcript" | "summary" | "keypoint" | "actionitem";
  matchText: string;
  context: string;
  highlightStart: number;
  highlightEnd: number;
}

export interface SearchOptions {
  query: string;
  limit?: number;
  offset?: number;
  startDate?: Date;
  endDate?: Date;
  minSpeakers?: number;
  maxSpeakers?: number;
  sentiment?: "positive" | "neutral" | "negative";
}

/**
 * Search across all transcripts and analyses
 */
export async function searchTranscripts(options: SearchOptions): Promise<SearchResult[]> {
  const db = await getDb();
  if (!db) return [];

  const { query, limit = 50, offset = 0, startDate, endDate, minSpeakers, maxSpeakers, sentiment } = options;

  if (!query || query.trim().length === 0) {
    return [];
  }

  const searchTerm = `%${query}%`;
  const results: SearchResult[] = [];

  try {
    // Build where conditions
    const conditions = [];

    if (startDate) {
      conditions.push(gte(recordings.createdAt, startDate));
    }
    if (endDate) {
      conditions.push(lte(recordings.createdAt, endDate));
    }
    if (minSpeakers !== undefined) {
      conditions.push(gte(recordings.speakerCount, minSpeakers));
    }
    if (maxSpeakers !== undefined) {
      conditions.push(lte(recordings.speakerCount, maxSpeakers));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    // Search in transcripts
    const transcriptMatches = await db
      .select({
        recordingId: recordings.id,
        recordingTitle: recordings.title,
        recordingDate: recordings.createdAt,
        speakerCount: recordings.speakerCount,
        detectedLanguage: recordings.detectedLanguage,
        rawTranscript: transcripts.rawTranscript,
        translatedTranscript: transcripts.translatedTranscript,
      })
      .from(recordings)
      .innerJoin(transcripts, eq(recordings.id, transcripts.recordingId))
      .where(
        whereClause
          ? and(
              whereClause,
              or(
                like(transcripts.rawTranscript, searchTerm),
                like(transcripts.translatedTranscript, searchTerm)
              )
            )
          : or(like(transcripts.rawTranscript, searchTerm), like(transcripts.translatedTranscript, searchTerm))
      )
      .limit(limit)
      .offset(offset);

    // Process transcript matches
    for (const match of transcriptMatches) {
      const textToSearch = match.translatedTranscript || match.rawTranscript;
      const searchIndex = textToSearch.toLowerCase().indexOf(query.toLowerCase());

      if (searchIndex !== -1) {
        const contextStart = Math.max(0, searchIndex - 100);
        const contextEnd = Math.min(textToSearch.length, searchIndex + query.length + 100);
        const context = textToSearch.substring(contextStart, contextEnd);

        results.push({
          recordingId: match.recordingId,
          recordingTitle: match.recordingTitle,
          recordingDate: match.recordingDate,
          speakerCount: match.speakerCount,
          detectedLanguage: match.detectedLanguage ?? undefined,
          matchType: "transcript",
          matchText: query,
          context: context,
          highlightStart: searchIndex - contextStart,
          highlightEnd: searchIndex - contextStart + query.length,
        });
      }
    }

    // Search in analyses
    const analysisMatches = await db
      .select({
        recordingId: recordings.id,
        recordingTitle: recordings.title,
        recordingDate: recordings.createdAt,
        speakerCount: recordings.speakerCount,
        detectedLanguage: recordings.detectedLanguage,
        summary: analyses.summary,
        keyPoints: analyses.keyPoints as any,
        actionItems: analyses.actionItems as any,
        analysisSentiment: analyses.sentiment,
      })
      .from(recordings)
      .innerJoin(transcripts, eq(recordings.id, transcripts.recordingId))
      .innerJoin(analyses, eq(transcripts.id, analyses.transcriptId))
      .where(
        sentiment
          ? whereClause
            ? and(
                whereClause,
                eq(analyses.sentiment, sentiment),
                or(
                  like(analyses.summary, searchTerm),
                  like(analyses.keyPoints, searchTerm),
                  like(analyses.actionItems, searchTerm)
                )
              )
            : and(
                eq(analyses.sentiment, sentiment),
                or(
                  like(analyses.summary, searchTerm),
                  like(analyses.keyPoints, searchTerm),
                  like(analyses.actionItems, searchTerm)
                )
              )
          : whereClause
            ? and(
                whereClause,
                or(
                  like(analyses.summary, searchTerm),
                  like(analyses.keyPoints, searchTerm),
                  like(analyses.actionItems, searchTerm)
                )
              )
            : or(
                like(analyses.summary, searchTerm),
                like(analyses.keyPoints, searchTerm),
                like(analyses.actionItems, searchTerm)
              )
      )
      .limit(limit)
      .offset(offset);

    for (const match of analysisMatches) {
      // Search in summary
      const summary = match.summary || "";
      if (summary.toLowerCase().includes(query.toLowerCase())) {
        const searchIndex = summary.toLowerCase().indexOf(query.toLowerCase());
        const contextStart = Math.max(0, searchIndex - 100);
        const contextEnd = Math.min(summary.length, searchIndex + query.length + 100);
        const context = summary.substring(contextStart, contextEnd);

        results.push({
          recordingId: match.recordingId,
          recordingTitle: match.recordingTitle,
          recordingDate: match.recordingDate,
          speakerCount: match.speakerCount,
          detectedLanguage: match.detectedLanguage ?? undefined,
          matchType: "summary",
          matchText: query,
          context: context,
          highlightStart: searchIndex - contextStart,
          highlightEnd: searchIndex - contextStart + query.length,
        });
      }

      // Search in key points
      try {
        const keyPointsStr = String(match.keyPoints || "[]");
        const keyPoints = JSON.parse(keyPointsStr) as string[];
        for (const point of keyPoints) {
          if (point.toLowerCase().includes(query.toLowerCase())) {
            const searchIndex = point.toLowerCase().indexOf(query.toLowerCase());
            results.push({
              recordingId: match.recordingId,
              recordingTitle: match.recordingTitle,
              recordingDate: match.recordingDate,
              speakerCount: match.speakerCount,
              detectedLanguage: match.detectedLanguage ?? undefined,
              matchType: "keypoint",
              matchText: query,
              context: point,
              highlightStart: searchIndex,
              highlightEnd: searchIndex + query.length,
            });
          }
        }
      } catch (e) {
        console.warn("Failed to parse key points:", e);
      }

      // Search in action items
      try {
        const actionItemsStr = String(match.actionItems || "[]");
        const actionItems = JSON.parse(actionItemsStr) as Array<{ item: string; assignedTo?: string }>;
        for (const item of actionItems) {
          if (item.item.toLowerCase().includes(query.toLowerCase())) {
            const searchIndex = item.item.toLowerCase().indexOf(query.toLowerCase());
            results.push({
              recordingId: match.recordingId,
              recordingTitle: match.recordingTitle,
              recordingDate: match.recordingDate,
              speakerCount: match.speakerCount,
              detectedLanguage: match.detectedLanguage ?? undefined,
              matchType: "actionitem",
              matchText: query,
              context: item.item,
              highlightStart: searchIndex,
              highlightEnd: searchIndex + query.length,
            });
          }
        }
      } catch (e) {
        console.warn("Failed to parse action items:", e);
      }
    }

    // Remove duplicates and sort by date
    const uniqueResults = Array.from(
      new Map(results.map((r) => [`${r.recordingId}-${r.matchType}`, r])).values()
    );

    return uniqueResults.sort((a, b) => b.recordingDate.getTime() - a.recordingDate.getTime()).slice(0, limit);
  } catch (error) {
    console.error("Search error:", error);
    return [];
  }
}

/**
 * Get search suggestions based on partial query
 */
export async function getSearchSuggestions(query: string, limit: number = 10): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];

  if (!query || query.trim().length < 2) {
    return [];
  }

  const searchTerm = `${query}%`;
  const suggestions = new Set<string>();

  try {
    // Get unique words from transcripts that start with the query
    const transcriptMatches = await db
      .select({ rawTranscript: transcripts.rawTranscript })
      .from(transcripts)
      .where(like(transcripts.rawTranscript, searchTerm))
      .limit(100);

    for (const match of transcriptMatches) {
      const words = match.rawTranscript.split(/\s+/);
      for (const word of words) {
        if (word.toLowerCase().startsWith(query.toLowerCase())) {
          suggestions.add(word.replace(/[^\w]/g, ""));
          if (suggestions.size >= limit) break;
        }
      }
      if (suggestions.size >= limit) break;
    }

    return Array.from(suggestions).slice(0, limit);
  } catch (error) {
    console.error("Suggestions error:", error);
    return [];
  }
}
