import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Audio } from "expo-av";
import * as KeepAwake from "expo-keep-awake";
import * as Haptics from "expo-haptics";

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
  const [isScreenAwakeActive, setIsScreenAwakeActive] = useState(false);

  // Manage screen awake state with retry logic
  useEffect(() => {
    if (isScreenAwakeActive) {
      const activateKeepAwake = async () => {
        try {
          await KeepAwake.activateKeepAwakeAsync();
          console.log("Screen wake lock activated");
        } catch (e: any) {
          console.warn("Failed to activate keep awake, retrying...", e);
          // Retry after 1 second
          setTimeout(() => {
            KeepAwake.activateKeepAwakeAsync().catch((err: any) => console.warn("Keep awake retry failed", err));
          }, 1000);
        }
      };
      
      activateKeepAwake();
      
      return () => {
        KeepAwake.deactivateKeepAwake().catch((e: any) => console.warn("Failed to deactivate keep awake", e));
      };
    }
  }, [isScreenAwakeActive]);

  const startRecording = useCallback(async () => {
    try {
      // Request permissions
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        setState((prev) => ({ ...prev, error: "Microphone permission denied" }));
        return;
      }

      // Set audio mode for background recording
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        interruptionModeIOS: 1, // INTERRUPT_MODE_DO_NOT_MIX
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        interruptionModeAndroid: 1, // INTERRUPT_MODE_DO_NOT_MIX
        staysActiveInBackground: true, // Allow recording in background
      });

      // Create and start recording
      const newRecording = new Audio.Recording();
      await newRecording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await newRecording.startAsync();

      setRecording(newRecording);
      setIsScreenAwakeActive(true);
      
      // Haptic feedback for recording start
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (e) {
        console.warn("Haptic feedback failed", e);
      }
      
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
      setIsScreenAwakeActive(false);
    }
  }, []);

  const pauseRecording = useCallback(async () => {
    try {
      if (recording) {
        await recording.pauseAsync();
        setIsScreenAwakeActive(false);
        
        // Haptic feedback for pause
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (e) {
          console.warn("Haptic feedback failed", e);
        }
        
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
        setIsScreenAwakeActive(true);
        
        // Haptic feedback for resume
        try {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } catch (e) {
          console.warn("Haptic feedback failed", e);
        }
        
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

        setIsScreenAwakeActive(false);
        
        // Haptic feedback for stop
        try {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        } catch (e) {
          console.warn("Haptic feedback failed", e);
        }
        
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
      setIsScreenAwakeActive(false);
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

      setIsScreenAwakeActive(false);
      
      // Haptic feedback for cancel
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      } catch (e) {
        console.warn("Haptic feedback failed", e);
      }
      
      setState({
        isRecording: false,
        isPaused: false,
        duration: 0,
        recordingUri: null,
        error: null,
      });

      setRecording(null);
      setIsScreenAwakeActive(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to start recording";
      setState((prev) => ({ ...prev, error: errorMessage }));
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isScreenAwakeActive) {
        KeepAwake.deactivateKeepAwake().catch((e: any) => console.warn("Failed to deactivate keep awake on unmount", e));
      }
    };
  }, [isScreenAwakeActive]);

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
