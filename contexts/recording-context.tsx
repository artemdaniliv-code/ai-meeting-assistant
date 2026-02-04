import React, { createContext, useContext, useState, useCallback } from "react";
import { Audio } from "expo-av";

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  duration: number;
  recordingUri: string | null;
  error: string | null;
}

export interface RecordingContextType {
  state: RecordingState;
  startRecording: () => Promise<void>;
  pauseRecording: () => Promise<void>;
  resumeRecording: () => Promise<void>;
  stopRecording: () => Promise<string | null>;
  cancelRecording: () => Promise<void>;
}

const RecordingContext = createContext<RecordingContextType | undefined>(undefined);

export function RecordingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    duration: 0,
    recordingUri: null,
    error: null,
  });

  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [durationInterval, setDurationInterval] = useState<ReturnType<typeof setInterval> | null>(null);

  const startRecording = useCallback(async () => {
    try {
      // Request permissions
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        setState((prev) => ({ ...prev, error: "Microphone permission denied" }));
        return;
      }

      // Set audio mode
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
      });

      // Create and start recording
      const newRecording = new Audio.Recording();
      await newRecording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await newRecording.startAsync();

      setRecording(newRecording);
      setState((prev) => ({
        ...prev,
        isRecording: true,
        isPaused: false,
        duration: 0,
        error: null,
      }));

      // Start duration timer
      const interval = setInterval(() => {
        setState((prev) => ({ ...prev, duration: prev.duration + 1 }));
      }, 1000);
      setDurationInterval(interval as any);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to start recording";
      setState((prev) => ({ ...prev, error: errorMessage }));
    }
  }, []);

  const pauseRecording = useCallback(async () => {
    try {
      if (recording) {
        await recording.pauseAsync();
        setState((prev) => ({ ...prev, isPaused: true }));
        if (durationInterval) clearInterval(durationInterval);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to pause recording";
      setState((prev) => ({ ...prev, error: errorMessage }));
    }
  }, [recording, durationInterval]);

  const resumeRecording = useCallback(async () => {
    try {
      if (recording) {
        await recording.startAsync();
        setState((prev) => ({ ...prev, isPaused: false }));

        // Resume duration timer
        const interval = setInterval(() => {
          setState((prev) => ({ ...prev, duration: prev.duration + 1 }));
        }, 1000);
        setDurationInterval(interval as any);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to resume recording";
      setState((prev) => ({ ...prev, error: errorMessage }));
    }
  }, [recording]);

  const stopRecording = useCallback(async (): Promise<string | null> => {
    try {
      if (recording) {
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();

      if (durationInterval) clearInterval(durationInterval);

      setState((prev) => ({
        ...prev,
        isRecording: false,
        isPaused: false,
        recordingUri: uri,
        error: null,
      }));

      setRecording(null);
      setDurationInterval(null);
        return uri;
      }
      return null;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to stop recording";
      setState((prev) => ({ ...prev, error: errorMessage }));
      return null;
    }
  }, [recording, durationInterval]);

  const cancelRecording = useCallback(async () => {
    try {
      if (recording) {
        await recording.stopAndUnloadAsync();
        // Delete the file
        const uri = recording.getURI();
        if (uri) {
          // File will be cleaned up by the system
        }
      }

      if (durationInterval) clearInterval(durationInterval);

      setState({
        isRecording: false,
        isPaused: false,
        duration: 0,
        recordingUri: null,
        error: null,
      });

      setRecording(null);
      setDurationInterval(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to cancel recording";
      setState((prev) => ({ ...prev, error: errorMessage }));
    }
  }, [recording, durationInterval]);

  const value: RecordingContextType = {
    state,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    cancelRecording,
  };

  return <RecordingContext.Provider value={value}>{children}</RecordingContext.Provider>;
}

export function useRecording() {
  const context = useContext(RecordingContext);
  if (!context) {
    throw new Error("useRecording must be used within RecordingProvider");
  }
  return context;
}
