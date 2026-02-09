import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, recordings, transcripts, analyses, InsertRecording, InsertTranscript, InsertAnalysis } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Recording operations
export async function createRecording(data: InsertRecording) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(recordings).values(data);
  return result[0].insertId;
}

export async function getRecording(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(recordings).where(eq(recordings.id, id));
  return result[0] || null;
}

export async function listRecordings(limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(recordings)
    .orderBy(desc(recordings.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function updateRecording(id: number, data: Partial<InsertRecording>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(recordings).set(data).where(eq(recordings.id, id));
}

export async function deleteRecording(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(recordings).where(eq(recordings.id, id));
}

// Transcript operations
export async function createTranscript(data: InsertTranscript) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(transcripts).values(data);
  return result[0].insertId;
}

export async function getTranscript(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(transcripts).where(eq(transcripts.id, id));
  return result[0] || null;
}

export async function getTranscriptByRecordingId(recordingId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(transcripts).where(eq(transcripts.recordingId, recordingId));
  return result[0] || null;
}

export async function updateTranscript(id: number, data: Partial<InsertTranscript>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(transcripts).set(data).where(eq(transcripts.id, id));
}

// Analysis operations
export async function createAnalysis(data: InsertAnalysis) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(analyses).values(data);
  return result[0].insertId;
}

export async function getAnalysis(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(analyses).where(eq(analyses.id, id));
  return result[0] || null;
}

export async function getAnalysisByTranscriptId(transcriptId: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.select().from(analyses).where(eq(analyses.transcriptId, transcriptId));
  return result[0] || null;
}

export async function updateAnalysis(id: number, data: Partial<InsertAnalysis>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(analyses).set(data).where(eq(analyses.id, id));
}
