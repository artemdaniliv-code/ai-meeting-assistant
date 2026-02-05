import { useState, useCallback, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";
const OFFLINE_CACHE_KEY = "@ai_meeting_assistant_offline_cache";

export interface CachedRecording {
  recordingId: number;
  title: string;
  transcript: string;
  summary?: string;
  keyPoints?: string[];
  actionItems?: Array<{ item: string; assignedTo?: string }>;
  cachedAt: number;
  isSynced: boolean;
}

export function useOfflineCache() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cachedRecordings, setCachedRecordings] = useState<CachedRecording[]>([]);

  // Load cached recordings on mount
  useEffect(() => {
    loadCachedRecordings();
  }, []);

  const loadCachedRecordings = useCallback(async () => {
    try {
      const cached = await AsyncStorage.getItem(OFFLINE_CACHE_KEY);
      if (cached) {
        setCachedRecordings(JSON.parse(cached));
      }
    } catch (err) {
      console.warn("Failed to load cached recordings:", err);
    }
  }, []);

  const cacheRecording = useCallback(
    async (recordingId: number, recordingData: Omit<CachedRecording, "recordingId" | "cachedAt" | "isSynced">) => {
      try {
        setIsLoading(true);
        setError(null);

        const cachedRecord: CachedRecording = {
          recordingId,
          ...recordingData,
          cachedAt: Date.now(),
          isSynced: false,
        };

        // Update local cache
        const updated = cachedRecordings.filter((r) => r.recordingId !== recordingId);
        updated.push(cachedRecord);

        await AsyncStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(updated));
        setCachedRecordings(updated);

        // Also cache on server
        try {
          await axios.post(`${API_BASE_URL}/api/metadata/cache`, {
            recordingId,
            transcriptId: recordingId, // Simplified for now
            analysisId: recordingId, // Simplified for now
            cachedData: cachedRecord,
          });
        } catch (serverErr) {
          console.warn("Failed to cache on server:", serverErr);
          // Continue anyway - local cache is still available
        }

        return cachedRecord;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to cache recording";
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [cachedRecordings]
  );

  const getCachedRecording = useCallback(
    (recordingId: number): CachedRecording | null => {
      return cachedRecordings.find((r) => r.recordingId === recordingId) || null;
    },
    [cachedRecordings]
  );

  const removeCachedRecording = useCallback(
    async (recordingId: number) => {
      try {
        setIsLoading(true);
        setError(null);

        const updated = cachedRecordings.filter((r) => r.recordingId !== recordingId);

        await AsyncStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(updated));
        setCachedRecordings(updated);
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Failed to remove cached recording";
        setError(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [cachedRecordings]
  );

  const getCachedRecordingCount = useCallback(() => {
    return cachedRecordings.length;
  }, [cachedRecordings]);

  const syncCachedRecordings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const unsyncedRecordings = cachedRecordings.filter((r) => !r.isSynced);

      for (const recording of unsyncedRecordings) {
        try {
          await axios.post(`${API_BASE_URL}/api/metadata/cache`, {
            recordingId: recording.recordingId,
            transcriptId: recording.recordingId,
            analysisId: recording.recordingId,
            cachedData: recording,
          });

          // Mark as synced
          recording.isSynced = true;
        } catch (err) {
          console.warn(`Failed to sync recording ${recording.recordingId}:`, err);
        }
      }

      await AsyncStorage.setItem(OFFLINE_CACHE_KEY, JSON.stringify(cachedRecordings));
      setCachedRecordings([...cachedRecordings]);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to sync cached recordings";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [cachedRecordings]);

  const clearAllCache = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      await AsyncStorage.removeItem(OFFLINE_CACHE_KEY);
      setCachedRecordings([]);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to clear cache";
      setError(errorMsg);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    isLoading,
    error,
    cachedRecordings,
    cacheRecording,
    getCachedRecording,
    removeCachedRecording,
    getCachedRecordingCount,
    syncCachedRecordings,
    clearAllCache,
    loadCachedRecordings,
  };
}
