import axios from "axios";

const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;
const ASSEMBLYAI_BASE_URL = "https://api.assemblyai.com/v2";

interface TranscriptResponse {
  id: string;
  status: "queued" | "processing" | "completed" | "error";
  error?: string;
  text?: string;
  speakers?: number;
  speaker_labels?: Array<{
    speaker: number;
    start: number;
    end: number;
  }>;
  utterances?: Array<{
    speaker: number;
    confidence: number;
    start: number;
    end: number;
    text: string;
  }>;
  language_code?: string;
}

interface TranscriptionOptions {
  speaker_labels?: boolean;
  language_detection?: boolean;
  language_code?: string;
}

/**
 * Submit audio file to AssemblyAI for transcription
 */
export async function submitTranscription(
  audioUrl: string,
  options: TranscriptionOptions = {}
): Promise<string> {
  if (!ASSEMBLYAI_API_KEY) {
    throw new Error("ASSEMBLYAI_API_KEY not configured");
  }

  try {
    const response = await axios.post(
      `${ASSEMBLYAI_BASE_URL}/transcript`,
      {
        audio_url: audioUrl,
        speaker_labels: options.speaker_labels ?? true,
        language_detection: options.language_detection ?? true,
        speech_models: ["universal-2"],
        model: "universal-2",
      },
      {
        headers: {
          Authorization: ASSEMBLYAI_API_KEY,
        },
      }
    );

    return response.data.id;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`AssemblyAI submission failed: ${error.response?.data?.error || error.message}`);
    }
    throw error;
  }
}

/**
 * Poll for transcription status and results
 */
export async function getTranscriptionStatus(transcriptId: string): Promise<TranscriptResponse> {
  if (!ASSEMBLYAI_API_KEY) {
    throw new Error("ASSEMBLYAI_API_KEY not configured");
  }

  try {
    const response = await axios.get(`${ASSEMBLYAI_BASE_URL}/transcript/${transcriptId}`, {
      headers: {
        Authorization: ASSEMBLYAI_API_KEY,
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(`Failed to get transcription status: ${error.response?.data?.error || error.message}`);
    }
    throw error;
  }
}

/**
 * Wait for transcription to complete (with polling)
 */
export async function waitForTranscription(
  transcriptId: string,
  maxWaitMs: number = 600000 // 10 minutes
): Promise<TranscriptResponse> {
  const pollIntervalMs = 3000; // Poll every 3 seconds
  const startTime = Date.now();

  while (Date.now() - startTime < maxWaitMs) {
    const status = await getTranscriptionStatus(transcriptId);

    if (status.status === "completed") {
      return status;
    }

    if (status.status === "error") {
      throw new Error(`Transcription failed: ${status.error}`);
    }

    // Wait before polling again
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error(`Transcription timeout after ${maxWaitMs}ms`);
}

/**
 * Format transcription results with speaker labels
 */
export function formatTranscriptWithSpeakers(transcript: TranscriptResponse): string {
  if (!transcript.utterances || transcript.utterances.length === 0) {
    return transcript.text || "";
  }

  return transcript.utterances
    .map((utterance) => {
      const speakerLabel = `Speaker ${utterance.speaker}`;
      return `${speakerLabel}: ${utterance.text}`;
    })
    .join("\n");
}

/**
 * Extract speaker labels from transcription
 */
export function extractSpeakerInfo(transcript: TranscriptResponse): Array<{
  speaker: number;
  name: string;
  confidence: number;
}> {
  if (!transcript.utterances) {
    return [];
  }

  const speakers = new Map<
    number,
    {
      speaker: number;
      name: string;
      confidence: number;
    }
  >();

  transcript.utterances.forEach((utterance) => {
    if (!speakers.has(utterance.speaker)) {
      speakers.set(utterance.speaker, {
        speaker: utterance.speaker,
        name: `Speaker ${utterance.speaker}`,
        confidence: utterance.confidence,
      });
    }
  });

  return Array.from(speakers.values());
}
