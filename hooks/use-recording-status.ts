import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export interface RecordingStatus {
  recordingId: number;
  transcriptionStatus: "pending" | "completed" | "failed";
  analysisStatus: "pending" | "completed" | "failed";
  transcriptionError?: string;
  analysisError?: string;
}

export interface RecordingData {
  recording: {
    id: number;
    title: string;
    description?: string;
    audioUrl: string;
    duration: number;
    detectedLanguage?: string;
    speakerCount: number;
    createdAt: Date;
  };
  transcript: {
    id: number;
    rawTranscript: string;
    translatedTranscript?: string;
    speakerLabels: string; // JSON string
    transcriptionStatus: "pending" | "completed" | "failed";
  };
  analysis: {
    id: number;
    summary: string;
    keyPoints: string; // JSON string
    actionItems: string; // JSON string
    sentiment: "positive" | "neutral" | "negative";
    analysisStatus: "pending" | "completed" | "failed";
  };
}

export function useRecordingStatus(recordingId: number | null, pollInterval: number = 2000) {
  const [status, setStatus] = useState<RecordingStatus | null>(null);
  const [data, setData] = useState<RecordingData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    if (!recordingId) return;

    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/recordings/${recordingId}/status`);
      setStatus(response.data);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch status";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [recordingId]);

  const fetchData = useCallback(async () => {
    if (!recordingId) return;

    try {
      setIsLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/recordings/${recordingId}`);
      setData(response.data);
      setError(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch data";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [recordingId]);

  // Poll for status updates
  useEffect(() => {
    if (!recordingId) return;

    // Initial fetch
    fetchStatus();

    // Set up polling - but stop if processing is complete
    const interval = setInterval(() => {
      fetchStatus();
    }, pollInterval);

    // Stop polling once both transcription and analysis are complete or failed
    if (status?.transcriptionStatus !== "pending" && status?.analysisStatus !== "pending") {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [recordingId, pollInterval, fetchStatus, status?.transcriptionStatus, status?.analysisStatus]);

  // Fetch full data when processing is complete (only once)
  useEffect(() => {
    if (status?.transcriptionStatus === "completed" && status?.analysisStatus === "completed" && !data) {
      fetchData();
    }
  }, [status?.transcriptionStatus, status?.analysisStatus, data, fetchData]);

  const isProcessing =
    !isLoading && (status?.transcriptionStatus === "pending" || status?.analysisStatus === "pending");
  const isComplete =
    status?.transcriptionStatus === "completed" && status?.analysisStatus === "completed" && !!data;
  const hasFailed =
    status?.transcriptionStatus === "failed" || status?.analysisStatus === "failed";

  return {
    status,
    data,
    isLoading: isLoading && isProcessing,
    error,
    isProcessing,
    isComplete,
    hasFailed,
    refetch: fetchData,
  };
}
