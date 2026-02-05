import { useState, useCallback } from "react";
import axios from "axios";
import * as Clipboard from "expo-clipboard";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export interface ExportData {
  title: string;
  date: string;
  duration: string;
  speakerCount: number;
  language: string;
  transcript: string;
  summary?: string;
  keyPoints?: string[];
  actionItems?: Array<{ item: string; assignedTo?: string }>;
}

export function useMetadata() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ============ TAGS ============

  const addTag = useCallback(async (recordingId: number, tag: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.post(`${API_BASE_URL}/api/metadata/tags`, {
        recordingId,
        tag,
      });

      return response.data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to add tag";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getTags = useCallback(async (recordingId: number): Promise<string[]> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/metadata/tags/${recordingId}`);

      return response.data.tags || [];
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get tags";
      setError(errorMsg);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const removeTag = useCallback(async (recordingId: number, tag: string) => {
    try {
      setIsLoading(true);
      setError(null);

      await axios.delete(`${API_BASE_URL}/api/metadata/tags/${recordingId}/${tag}`);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to remove tag";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ============ SPEAKER NAMES ============

  const setSpeakerName = useCallback(async (recordingId: number, speakerId: string, customName: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.post(`${API_BASE_URL}/api/metadata/speaker-names`, {
        recordingId,
        speakerId,
        customName,
      });

      return response.data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to set speaker name";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getSpeakerNames = useCallback(async (recordingId: number): Promise<Record<string, string>> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/metadata/speaker-names/${recordingId}`);

      return response.data.speakerNames || {};
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get speaker names";
      setError(errorMsg);
      return {};
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ============ EXPORT ============

  const exportAsText = useCallback(async (recordingId: number) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/export/text/${recordingId}`, {
        responseType: "text",
      });

      return response.data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to export as text";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const exportAsHtml = useCallback(async (recordingId: number) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/export/html/${recordingId}`, {
        responseType: "text",
      });

      return response.data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to export as HTML";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getExportData = useCallback(async (recordingId: number): Promise<ExportData | null> => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/export/data/${recordingId}`);

      return response.data;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get export data";
      setError(errorMsg);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const copyActionItemsToClipboard = useCallback(async (recordingId: number) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/export/action-items/${recordingId}`, {
        responseType: "text",
      });

      await Clipboard.setStringAsync(response.data);
      return true;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to copy action items";
      setError(errorMsg);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const shareTranscript = useCallback(async (recordingId: number, format: "text" | "html" = "text") => {
    try {
      setIsLoading(true);
      setError(null);

      const exportData = await getExportData(recordingId);
      if (!exportData) {
        throw new Error("Failed to get export data");
      }

      const content = format === "text" ? await exportAsText(recordingId) : await exportAsHtml(recordingId);

      const fileName = `${exportData.title.replace(/[^a-z0-9]/gi, "_")}_transcript.${format === "text" ? "txt" : "html"}`;
      const fileUri = `${FileSystem.documentDirectory || FileSystem.cacheDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, content, { encoding: FileSystem.EncodingType.UTF8 });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: format === "text" ? "text/plain" : "text/html",
          dialogTitle: `Share ${exportData.title}`,
        });
      } else {
        setError("Sharing is not available on this device");
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to share transcript";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    // Tags
    addTag,
    getTags,
    removeTag,
    // Speaker names
    setSpeakerName,
    getSpeakerNames,
    // Export
    exportAsText,
    exportAsHtml,
    getExportData,
    copyActionItemsToClipboard,
    shareTranscript,
  };
}
