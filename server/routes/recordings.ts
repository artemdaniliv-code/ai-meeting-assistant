import { Router, Request, Response } from "express";
import { z } from "zod";
import * as fs from "fs";
import * as path from "path";
import {
  createRecording,
  getRecording,
  updateRecording,
  listRecordings,
  createTranscript,
  getTranscriptByRecordingId,
  updateTranscript,
  createAnalysis,
  getAnalysisByTranscriptId,
  updateAnalysis,
} from "../db";
import { submitTranscription, waitForTranscription, formatTranscriptWithSpeakers, extractSpeakerInfo } from "../services/transcription";
import { analyzeTranscript, translateToEnglish } from "../services/analysis";
import { storagePut } from "../storage";

const router = Router();

// Schema validation
const uploadRecordingSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
  audioData: z.string(), // Base64 encoded audio
  duration: z.number().positive(),
});

/**
 * POST /api/recordings/upload
 * Upload and process a recording
 */
router.post("/upload", async (req: Request, res: Response) => {
  try {
    const validation = uploadRecordingSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: "Invalid request data", details: validation.error });
    }

    const { title, description, audioData, duration } = validation.data;

    // Decode base64 audio
    const audioBuffer = Buffer.from(audioData, "base64");

    // Upload to S3
    const fileName = `recordings/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.wav`;
    const { url: audioUrl } = await storagePut(fileName, audioBuffer, "audio/wav");

    // Create recording in database
    const recordingId = await createRecording({
      title,
      description,
      audioUrl,
      duration,
      speakerCount: 1,
    });

    // Create transcript entry (pending)
    const transcriptId = await createTranscript({
      recordingId,
      rawTranscript: "",
      speakerLabels: "[]",
      transcriptionStatus: "pending",
    });

    // Create analysis entry (pending)
    const analysisId = await createAnalysis({
      transcriptId,
      summary: "",
      keyPoints: "[]",
      actionItems: "[]",
      analysisStatus: "pending",
    });

    // Start async processing
    processRecording(recordingId, transcriptId, analysisId, audioUrl).catch((error: any) => {
      console.error(`Error processing recording ${recordingId}:`, error);
    });

    res.json({
      recordingId,
      transcriptId,
      analysisId,
      status: "processing",
      message: "Recording uploaded. Processing started...",
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ error: "Failed to upload recording" });
  }
});

/**
 * GET /api/recordings
 * Get all recordings (paginated)
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const allRecordings = await listRecordings(limit, offset);

    res.json({
      recordings: allRecordings,
      limit,
      offset,
    });
  } catch (error) {
    console.error("List recordings error:", error);
    res.status(500).json({ error: "Failed to list recordings" });
  }
});

/**
 * GET /api/recordings/:id
 * Get recording details
 */
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const recording = await getRecording(parseInt(req.params.id));
    if (!recording) {
      return res.status(404).json({ error: "Recording not found" });
    }

    const transcript = await getTranscriptByRecordingId(recording.id);
    const analysis = transcript ? await getAnalysisByTranscriptId(transcript.id) : null;

    res.json({
      recording,
      transcript,
      analysis,
    });
  } catch (error) {
    console.error("Get recording error:", error);
    res.status(500).json({ error: "Failed to get recording" });
  }
});

/**
 * GET /api/recordings/:id/status
 * Get processing status
 */
router.get("/:id/status", async (req: Request, res: Response) => {
  try {
    const recording = await getRecording(parseInt(req.params.id));
    if (!recording) {
      return res.status(404).json({ error: "Recording not found" });
    }

    const transcript = await getTranscriptByRecordingId(recording.id);
    const analysis = transcript ? await getAnalysisByTranscriptId(transcript.id) : null;

    res.json({
      recordingId: recording.id,
      transcriptionStatus: transcript?.transcriptionStatus || "pending",
      analysisStatus: analysis?.analysisStatus || "pending",
      transcriptionError: transcript?.transcriptionError,
      analysisError: analysis?.analysisError,
    });
  } catch (error) {
    console.error("Status error:", error);
    res.status(500).json({ error: "Failed to get status" });
  }
});

/**
 * Background processing function
 */
async function processRecording(
  recordingId: number,
  transcriptId: number,
  analysisId: number,
  audioUrl: string
): Promise<void> {
  try {
    // Step 1: Submit to AssemblyAI
    console.log(`[${recordingId}] Submitting to AssemblyAI...`);
    const assemblyAiId = await submitTranscription(audioUrl);

    // Step 2: Wait for transcription
    console.log(`[${recordingId}] Waiting for transcription (${assemblyAiId})...`);
    const transcriptionResult = await waitForTranscription(assemblyAiId);

    // Step 3: Format transcript with speaker labels
    const formattedTranscript = formatTranscriptWithSpeakers(transcriptionResult);
    const speakerInfo = extractSpeakerInfo(transcriptionResult);

    // Step 4: Translate if needed
    let translatedTranscript = formattedTranscript;
    const detectedLanguage = transcriptionResult.language_code || "en";

    if (detectedLanguage !== "en") {
      console.log(`[${recordingId}] Translating from ${detectedLanguage}...`);
      translatedTranscript = await translateToEnglish(formattedTranscript, detectedLanguage);
    }

    // Step 5: Update transcript in database
    await updateTranscript(transcriptId, {
      rawTranscript: formattedTranscript,
      translatedTranscript: translatedTranscript !== formattedTranscript ? translatedTranscript : undefined,
      speakerLabels: JSON.stringify(speakerInfo),
      transcriptionStatus: "completed",
    });

    // Step 6: Update recording with speaker count
    await updateRecording(recordingId, {
      speakerCount: speakerInfo.length,
      detectedLanguage,
    });

    // Step 7: Analyze transcript
    console.log(`[${recordingId}] Analyzing transcript...`);
    const analysis = await analyzeTranscript(translatedTranscript, detectedLanguage);

    // Step 8: Update analysis in database
    await updateAnalysis(analysisId, {
      summary: analysis.summary,
      keyPoints: JSON.stringify(analysis.keyPoints),
      actionItems: JSON.stringify(analysis.actionItems),
      sentiment: analysis.sentiment,
      analysisStatus: "completed",
    });

    console.log(`[${recordingId}] Processing complete!`);
  } catch (error) {
    console.error(`[${recordingId}] Processing failed:`, error);

    const errorMessage = error instanceof Error ? error.message : "Unknown error";

    // Update status to failed
    await updateTranscript(transcriptId, {
      transcriptionStatus: "failed",
      transcriptionError: errorMessage,
    });

    await updateAnalysis(analysisId, {
      analysisStatus: "failed",
      analysisError: errorMessage,
    });
  }
}

export default router;
