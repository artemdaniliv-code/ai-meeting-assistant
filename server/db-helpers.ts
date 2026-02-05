import { eq, and } from "drizzle-orm";
import { tags, speakerNames, offlineCache } from "../drizzle/schema";
import { getDb } from "./db";

// ============ TAGS ============

export async function addTag(recordingId: number, tag: string): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(tags).values({
    recordingId,
    tag: tag.toLowerCase().trim(),
  });

  return result[0].insertId;
}

export async function getTags(recordingId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];

  const recordTags = await db.select({ tag: tags.tag }).from(tags).where(eq(tags.recordingId, recordingId));

  return recordTags.map((t) => t.tag);
}

export async function removeTag(recordingId: number, tag: string): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.delete(tags).where(and(eq(tags.recordingId, recordingId), eq(tags.tag, tag.toLowerCase().trim())));
}

export async function getRecordingsByTag(tag: string): Promise<number[]> {
  const db = await getDb();
  if (!db) return [];

  const results = await db
    .select({ recordingId: tags.recordingId })
    .from(tags)
    .where(eq(tags.tag, tag.toLowerCase().trim()));

  return results.map((r) => r.recordingId);
}

// ============ SPEAKER NAMES ============

export async function setSpeakerName(recordingId: number, speakerId: string, customName: string): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if mapping already exists
  const existing = await db
    .select({ id: speakerNames.id })
    .from(speakerNames)
    .where(and(eq(speakerNames.recordingId, recordingId), eq(speakerNames.speakerId, speakerId)));

  if (existing.length > 0) {
    // Update existing
    await db
      .update(speakerNames)
      .set({ customName })
      .where(eq(speakerNames.id, existing[0].id));
    return existing[0].id;
  } else {
    // Insert new
    const result = await db.insert(speakerNames).values({
      recordingId,
      speakerId,
      customName,
    });
    return result[0].insertId;
  }
}

export async function getSpeakerNames(recordingId: number): Promise<Record<string, string>> {
  const db = await getDb();
  if (!db) return {};

  const mappings = await db
    .select({ speakerId: speakerNames.speakerId, customName: speakerNames.customName })
    .from(speakerNames)
    .where(eq(speakerNames.recordingId, recordingId));

  const result: Record<string, string> = {};
  for (const mapping of mappings) {
    result[mapping.speakerId] = mapping.customName;
  }
  return result;
}

export async function removeSpeakerName(recordingId: number, speakerId: string): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .delete(speakerNames)
    .where(and(eq(speakerNames.recordingId, recordingId), eq(speakerNames.speakerId, speakerId)));
}

// ============ OFFLINE CACHE ============

export async function cacheRecordingData(
  recordingId: number,
  transcriptId: number,
  analysisId: number,
  cachedData: Record<string, any>
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if cache already exists
  const existing = await db
    .select({ id: offlineCache.id })
    .from(offlineCache)
    .where(eq(offlineCache.recordingId, recordingId));

  const cacheJson = JSON.stringify(cachedData);

  if (existing.length > 0) {
    // Update existing cache
    await db
      .update(offlineCache)
      .set({
        cachedData: cacheJson,
        isSynced: false,
      })
      .where(eq(offlineCache.id, existing[0].id));
    return existing[0].id;
  } else {
    // Insert new cache
    const result = await db.insert(offlineCache).values({
      recordingId,
      transcriptId,
      analysisId,
      cachedData: cacheJson,
      isSynced: false,
    });
    return result[0].insertId;
  }
}

export async function getCachedRecordingData(recordingId: number): Promise<Record<string, any> | null> {
  const db = await getDb();
  if (!db) return null;

  const cache = await db
    .select({ cachedData: offlineCache.cachedData })
    .from(offlineCache)
    .where(eq(offlineCache.recordingId, recordingId));

  if (cache.length === 0) return null;

  try {
    return JSON.parse(cache[0].cachedData);
  } catch (e) {
    console.error("Failed to parse cached data:", e);
    return null;
  }
}

export async function getAllCachedRecordings(): Promise<Array<{ recordingId: number; data: Record<string, any> }>> {
  const db = await getDb();
  if (!db) return [];

  const caches = await db.select({ recordingId: offlineCache.recordingId, cachedData: offlineCache.cachedData }).from(offlineCache);

  return caches
    .map((c) => {
      try {
        return {
          recordingId: c.recordingId,
          data: JSON.parse(c.cachedData),
        };
      } catch (e) {
        console.error("Failed to parse cached data for recording", c.recordingId, e);
        return null;
      }
    })
    .filter((c) => c !== null) as Array<{ recordingId: number; data: Record<string, any> }>;
}

export async function markCacheAsSynced(recordingId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.update(offlineCache).set({ isSynced: true }).where(eq(offlineCache.recordingId, recordingId));
}

export async function removeCachedRecording(recordingId: number): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.delete(offlineCache).where(eq(offlineCache.recordingId, recordingId));
}
