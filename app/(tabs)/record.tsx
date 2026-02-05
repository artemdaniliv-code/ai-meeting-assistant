import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useRecording } from "@/contexts/recording-context";
import { useUploadRecording } from "@/hooks/use-upload-recording";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export default function RecordScreen() {
  const router = useRouter();
  const colors = useColors();
  const { state, startRecording, pauseRecording, resumeRecording, stopRecording, cancelRecording } = useRecording();

  const handleStartRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await startRecording();
    } catch (error) {
      console.error("Error starting recording:", error);
    }
  };

  const handlePauseRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await pauseRecording();
    } catch (error) {
      console.error("Error pausing recording:", error);
    }
  };

  const handleResumeRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await resumeRecording();
    } catch (error) {
      console.error("Error resuming recording:", error);
    }
  };

  const { uploadRecording, isUploading, error: uploadError } = useUploadRecording();
  const [uploadingRecordingUri, setUploadingRecordingUri] = useState<string | null>(null);

  const handleStopRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const uri = await stopRecording();
      if (uri) {
        setUploadingRecordingUri(uri);
        // Upload recording
        const recordingId = await uploadRecording(uri, "Meeting Recording", "", state.duration);
        if (recordingId) {
          // Navigate to transcript screen with recording ID
          router.push({
            pathname: "./transcript",
            params: { recordingId: recordingId.toString() },
          });
        }
      }
    } catch (error) {
      console.error("Error stopping recording:", error);
    }
  };

  const handleCancelRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      await cancelRecording();
      router.back();
    } catch (error) {
      console.error("Error canceling recording:", error);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    contentContainer: {
      flexGrow: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    mainContainer: {
      width: "100%",
      maxWidth: 400,
      gap: 32,
    },
    statusContainer: {
      alignItems: "center",
      gap: 16,
    },
    statusTitle: {
      fontSize: 32,
      fontWeight: "bold",
      color: colors.foreground,
    },
    durationText: {
      fontSize: 48,
      fontWeight: "bold",
      color: colors.primary,
    },
    waveformContainer: {
      width: "100%",
      height: 128,
      backgroundColor: colors.surface,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
    },
    waveformBar: {
      borderRadius: 2,
      backgroundColor: colors.primary,
    },
    errorContainer: {
      backgroundColor: colors.error + "1A",
      borderWidth: 1,
      borderColor: colors.error,
      borderRadius: 8,
      padding: 16,
    },
    errorText: {
      color: colors.error,
      fontSize: 14,
    },
    buttonsContainer: {
      gap: 12,
    },
    uploadingContainer: {
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    uploadingText: {
      color: colors.muted,
    },
    button: {
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonPrimary: {
      backgroundColor: colors.primary,
    },
    buttonWarning: {
      backgroundColor: colors.warning || "#F59E0B",
    },
    buttonSuccess: {
      backgroundColor: colors.success,
    },
    buttonError: {
      backgroundColor: colors.error,
    },
    buttonSecondary: {
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonText: {
      fontWeight: "600",
      fontSize: 16,
      color: colors.background,
    },
    buttonSecondaryText: {
      color: colors.foreground,
    },
    backButton: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    backButtonText: {
      fontWeight: "600",
      color: colors.foreground,
    },
  });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.contentContainer} style={styles.container}>
        <View style={styles.mainContainer}>
          {/* Recording Status */}
          <View style={styles.statusContainer}>
            <Text style={styles.statusTitle}>{state.isRecording ? "Recording..." : "Ready to Record"}</Text>
            <Text style={styles.durationText}>{formatTime(state.duration)}</Text>
          </View>

          {/* Waveform Placeholder */}
          <View style={styles.waveformContainer}>
            {state.isRecording ? (
              <View style={{ flexDirection: "row", gap: 4, alignItems: "center", justifyContent: "center", height: "100%" }}>
                {[...Array(20)].map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.waveformBar,
                      {
                        width: 3,
                        height: Math.random() * 80 + 20,
                        opacity: state.isRecording ? 0.7 : 0.3,
                      },
                    ]}
                  />
                ))}
              </View>
            ) : (
              <Text style={{ color: colors.muted }}>Tap Start to begin recording</Text>
            )}
          </View>

          {/* Error Message */}
          {state.error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{state.error}</Text>
            </View>
          )}

          {/* Upload Status */}
          {uploadError && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{uploadError}</Text>
            </View>
          )}

          {/* Control Buttons */}
          <View style={styles.buttonsContainer}>
            {isUploading && (
              <View style={styles.uploadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.uploadingText}>Uploading recording...</Text>
              </View>
            )}

            {!state.isRecording && !isUploading ? (
              <Pressable
                onPress={handleStartRecording}
                style={({ pressed }) => [
                  styles.button,
                  styles.buttonPrimary,
                  pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.buttonText}>Start Recording</Text>
              </Pressable>
            ) : state.isRecording && !isUploading ? (
              <>
                <Pressable
                  onPress={state.isPaused ? handleResumeRecording : handlePauseRecording}
                  style={({ pressed }) => [
                    styles.button,
                    styles.buttonWarning,
                    pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text style={styles.buttonText}>{state.isPaused ? "Resume" : "Pause"}</Text>
                </Pressable>

                <Pressable
                  onPress={handleStopRecording}
                  style={({ pressed }) => [
                    styles.button,
                    styles.buttonSuccess,
                    pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text style={styles.buttonText}>Stop Recording</Text>
                </Pressable>
              </>
            ) : null}

            {state.isRecording && (
              <Pressable
                onPress={handleCancelRecording}
                style={({ pressed }) => [
                  styles.button,
                  styles.buttonError,
                  pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                ]}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </Pressable>
            )}
          </View>

          {/* Back Button */}
          {!state.isRecording && (
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => [
                styles.backButton,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
