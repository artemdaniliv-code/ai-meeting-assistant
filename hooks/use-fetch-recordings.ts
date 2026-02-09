import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export interface Recording {
  id: number;
  title: string;
  description: string | null;
  audioUrl: string;
  duration: number;
  speakerCount: number;
  detectedLanguage: string | null;
  createdAt: Date;
}

export function useFetchRecordings(limit = 50, offset = 0) {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecordings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(`${API_BASE_URL}/api/recordings`, {
        params: { limit, offset },
        timeout: 10000,
      });

      setRecordings(response.data.recordings || []);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to fetch recordings";
      setError(errorMessage);
      console.error("Error fetching recordings:", err);
    } finally {
      setLoading(false);
    }
  }, [limit, offset]);

  useEffect(() => {
    fetchRecordings();
  }, [fetchRecordings]);

  const refetch = useCallback(() => {
    fetchRecordings();
  }, [fetchRecordings]);

  return { recordings, loading, error, refetch };
}
