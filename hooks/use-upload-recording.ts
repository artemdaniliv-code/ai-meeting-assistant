import { useState, useCallback } from "react";
import * as FileSystem from "expo-file-system/legacy";
import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export interface UploadProgress {
  isUploading: boolean;
  progress: number;
  error: string | null;
  recordingId: number | null;
}

export function useUploadRecording() {
  const [uploadState, setUploadState] = useState<UploadProgress>({
    isUploading: false,
    progress: 0,
    error: null,
    recordingId: null,
  });

  const uploadRecording = useCallback(
    async (
      recordingUri: string,
      title: string,
      description?: string,
      duration?: number
    ): Promise<number | null> => {
      try {
        setUploadState({
          isUploading: true,
          progress: 0,
          error: null,
          recordingId: null,
        });

        // Read audio file as base64
        const base64Audio = await FileSystem.readAsStringAsync(recordingUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Get file info for duration if not provided
        let recordingDuration = duration || 0;
        if (!recordingDuration) {
          try {
            // Try to extract duration from file metadata
            // This is a fallback - actual duration should be provided
            recordingDuration = 0;
          } catch (e) {
            console.warn("Could not determine recording duration");
          }
        }

        // Upload to backend
        const response = await axios.post(
          `${API_BASE_URL}/api/recordings/upload`,
          {
            title,
            description,
            audioData: base64Audio,
            duration: recordingDuration,
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
            timeout: 30000,
          }
        );

        const { recordingId, transcriptId, analysisId } = response.data;

        setUploadState({
          isUploading: false,
          progress: 100,
          error: null,
          recordingId,
        });

        return recordingId;
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Upload failed";

        setUploadState({
          isUploading: false,
          progress: 0,
          error: errorMessage,
          recordingId: null,
        });

        return null;
      }
    },
    []
  );

  const resetState = useCallback(() => {
    setUploadState({
      isUploading: false,
      progress: 0,
      error: null,
      recordingId: null,
    });
  }, []);

  return {
    ...uploadState,
    uploadRecording,
    resetState,
  };
}
