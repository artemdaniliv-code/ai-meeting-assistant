import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Recordings table - stores metadata about audio recordings
 */
export const recordings = mysqlTable("recordings", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  audioUrl: text("audioUrl").notNull(), // S3 URL to the audio file
  duration: int("duration").notNull(), // Duration in seconds
  detectedLanguage: varchar("detectedLanguage", { length: 10 }), // ISO 639-1 code (e.g., "es", "fr")
  speakerCount: int("speakerCount").default(1).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Recording = typeof recordings.$inferSelect;
export type InsertRecording = typeof recordings.$inferInsert;

/**
 * Transcripts table - stores full transcription with speaker diarization
 */
export const transcripts = mysqlTable("transcripts", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(), // Foreign key to recordings
  rawTranscript: text("rawTranscript").notNull(), // Full transcript text
  speakerLabels: text("speakerLabels").notNull(), // JSON array of speaker info
  translatedTranscript: text("translatedTranscript"), // Translated to English if needed
  transcriptionStatus: mysqlEnum("transcriptionStatus", ["pending", "completed", "failed"]).default("pending").notNull(),
  transcriptionError: text("transcriptionError"), // Error message if transcription failed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transcript = typeof transcripts.$inferSelect;
export type InsertTranscript = typeof transcripts.$inferInsert;

/**
 * Analysis table - stores AI-generated summaries and insights
 */
export const analyses = mysqlTable("analyses", {
  id: int("id").autoincrement().primaryKey(),
  transcriptId: int("transcriptId").notNull(), // Foreign key to transcripts
  summary: text("summary").notNull(), // 2-3 paragraph summary
  keyPoints: text("keyPoints").notNull(), // JSON array of key points
  actionItems: text("actionItems").notNull(), // JSON array of action items with speaker attribution
  sentiment: varchar("sentiment", { length: 20 }), // "positive", "neutral", "negative"
  sentimentScores: text("sentimentScores"), // JSON with per-speaker sentiment
  analysisStatus: mysqlEnum("analysisStatus", ["pending", "completed", "failed"]).default("pending").notNull(),
  analysisError: text("analysisError"), // Error message if analysis failed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = typeof analyses.$inferInsert;

/**
 * Tags table - stores user-defined tags for recordings
 */
export const tags = mysqlTable("tags", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(), // Foreign key to recordings
  tag: varchar("tag", { length: 100 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Tag = typeof tags.$inferSelect;
export type InsertTag = typeof tags.$inferInsert;

/**
 * Speaker Names table - stores custom speaker name mappings
 */
export const speakerNames = mysqlTable("speakerNames", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(), // Foreign key to recordings
  speakerId: varchar("speakerId", { length: 50 }).notNull(), // Original speaker ID from AssemblyAI (e.g., "Speaker 1")
  customName: varchar("customName", { length: 255 }).notNull(), // User-assigned name (e.g., "John")
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SpeakerName = typeof speakerNames.$inferSelect;
export type InsertSpeakerName = typeof speakerNames.$inferInsert;

/**
 * Offline Cache table - stores cached transcripts and analyses for offline access
 */
export const offlineCache = mysqlTable("offlineCache", {
  id: int("id").autoincrement().primaryKey(),
  recordingId: int("recordingId").notNull(), // Foreign key to recordings
  transcriptId: int("transcriptId"), // Foreign key to transcripts
  analysisId: int("analysisId"), // Foreign key to analyses
  cachedData: text("cachedData").notNull(), // JSON object with full recording data
  isSynced: boolean("isSynced").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type OfflineCache = typeof offlineCache.$inferSelect;
export type InsertOfflineCache = typeof offlineCache.$inferInsert;
