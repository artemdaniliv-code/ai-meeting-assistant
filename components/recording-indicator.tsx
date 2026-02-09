import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { useRecording } from "@/contexts/recording-context";
import { useColors } from "@/hooks/use-colors";

export function RecordingIndicator() {
  const { state } = useRecording();
  const colors = useColors();
  const [pulseAnim] = useState(new Animated.Value(1));

  // Pulsing animation for recording indicator
  useEffect(() => {
    if (state.isRecording && !state.isPaused) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 0.6,
            duration: 600,
            useNativeDriver: false,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [state.isRecording, state.isPaused, pulseAnim]);

  if (!state.isRecording) {
    return null;
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.error }]}>
      <Animated.View
        style={[
          styles.recordingDot,
          {
            opacity: pulseAnim,
          },
        ]}
      >
        <View style={[styles.dot, { backgroundColor: colors.background }]} />
      </Animated.View>

      <Text style={[styles.text, { color: colors.background }]}>
        {state.isPaused ? "PAUSED" : "RECORDING"}
      </Text>

      <Text style={[styles.duration, { color: colors.background }]}>
        {formatDuration(state.duration)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 8,
  },
  recordingDot: {
    width: 12,
    height: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
  },
  duration: {
    fontSize: 12,
    fontWeight: "500",
    marginLeft: 8,
  },
});
