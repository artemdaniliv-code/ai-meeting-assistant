import { useState, useCallback, useRef, useEffect } from "react";
import axios from "axios";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000";

export interface SearchResult {
  recordingId: number;
  recordingTitle: string;
  recordingDate: Date;
  speakerCount: number;
  detectedLanguage?: string;
  matchType: "transcript" | "summary" | "keypoint" | "actionitem";
  matchText: string;
  context: string;
  highlightStart: number;
  highlightEnd: number;
}

export interface SearchState {
  query: string;
  results: SearchResult[];
  isLoading: boolean;
  error: string | null;
  resultCount: number;
  suggestions: string[];
}

export function useSearch() {
  const [state, setState] = useState<SearchState>({
    query: "",
    results: [],
    isLoading: false,
    error: null,
    resultCount: 0,
    suggestions: [],
  });

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (query: string, limit: number = 50) => {
    if (!query || query.trim().length === 0) {
      setState((prev) => ({
        ...prev,
        query: "",
        results: [],
        resultCount: 0,
        error: null,
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        query,
        isLoading: true,
        error: null,
      }));

      const response = await axios.post(`${API_BASE_URL}/api/search`, {
        query: query.trim(),
        limit,
      });

      setState((prev) => ({
        ...prev,
        results: response.data.results,
        resultCount: response.data.resultCount,
        isLoading: false,
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Search failed";
      setState((prev) => ({
        ...prev,
        error: errorMessage,
        isLoading: false,
      }));
    }
  }, []);

  const getSuggestions = useCallback(async (query: string) => {
    if (!query || query.trim().length < 2) {
      setState((prev) => ({
        ...prev,
        suggestions: [],
      }));
      return;
    }

    try {
      const response = await axios.get(`${API_BASE_URL}/api/search/suggestions`, {
        params: { q: query.trim(), limit: 10 },
      });

      setState((prev) => ({
        ...prev,
        suggestions: response.data.suggestions,
      }));
    } catch (error) {
      console.warn("Failed to get suggestions:", error);
    }
  }, []);

  const debouncedSearch = useCallback(
    (query: string) => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        search(query);
      }, 300) as unknown as ReturnType<typeof setTimeout>;
    },
    [search]
  );

  const debouncedGetSuggestions = useCallback(
    (query: string) => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      debounceTimer.current = setTimeout(() => {
        getSuggestions(query);
      }, 200) as unknown as ReturnType<typeof setTimeout>;
    },
    [getSuggestions]
  );

  const clearSearch = useCallback(() => {
    setState({
      query: "",
      results: [],
      isLoading: false,
      error: null,
      resultCount: 0,
      suggestions: [],
    });
  }, []);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return {
    ...state,
    search,
    debouncedSearch,
    getSuggestions,
    debouncedGetSuggestions,
    clearSearch,
  };
}
