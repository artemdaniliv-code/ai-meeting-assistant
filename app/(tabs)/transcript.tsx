"use client";

import { View, Text, ScrollView, Pressable, ActivityIndicator, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useRecordingStatus } from "@/hooks/use-recording-status";
import { useColors } from "@/hooks/use-colors";
import * as Clipboard from "expo-clipboard";
import { useState } from "react";

export default function TranscriptScreen() {
  const router = useRouter();
  const colors = useColors();
  const { recordingUri, recordingId: recordingIdParam } = useLocalSearchParams();
  const recordingId = recordingIdParam ? parseInt(recordingIdParam as string) : null;
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const { status, data, isLoading, error, isProcessing, isComplete, hasFailed } = useRecordingStatus(recordingId);

  const handleCopyTranscript = async () => {
    if (data?.transcript) {
      const textToCopy = data.transcript.translatedTranscript || data.transcript.rawTranscript;
      await Clipboard.setStringAsync(textToCopy);
      setCopiedFeedback(true);
      setTimeout(() => setCopiedFeedback(false), 2000);
    }
  };

  const styles = StyleSheet.create({
    errorContainer: {
      backgroundColor: colors.error + "1A",
      borderWidth: 1,
      borderColor: colors.error,
      borderRadius: 8,
      padding: 16,
      gap: 8,
    },
    errorTitle: {
      color: colors.error,
      fontWeight: "600",
      fontSize: 16,
    },
    errorText: {
      color: colors.error,
      fontSize: 14,
    },
    transcriptContainer: {
      backgroundColor: colors.surface,
      borderRadius: 8,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    transcriptTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.foreground,
    },
    transcriptText: {
      color: colors.foreground,
      fontSize: 14,
      lineHeight: 20,
    },
    speakersContainer: {
      backgroundColor: colors.surface,
      borderRadius: 8,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    speakersTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.foreground,
    },
    speakersText: {
      color: colors.foreground,
      fontSize: 14,
    },
    button: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    buttonPrimary: {
      backgroundColor: colors.primary,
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
    languageNote: {
      color: colors.muted,
      fontSize: 12,
    },
  });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
        <View style={{ flex: 1, gap: 24 }}>
          {/* Header */}
          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 32, fontWeight: "bold", color: colors.foreground }}>Transcript</Text>
            <Text style={{ fontSize: 16, color: colors.muted }}>
              {isProcessing ? "Processing your recording..." : "Your meeting transcript"}
            </Text>
          </View>

          {/* Loading/Processing State */}
          {(isLoading || isProcessing) && (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={{ color: colors.muted, textAlign: "center" }}>
                {status?.transcriptionStatus === "pending" ? "Transcribing audio..." : "Processing..."}
              </Text>
              {status && (
                <Text style={{ fontSize: 12, color: colors.muted, textAlign: "center" }}>
                  Transcription: {status.transcriptionStatus} | Analysis: {status.analysisStatus}
                </Text>
              )}
            </View>
          )}

          {/* Error State */}
          {hasFailed && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorTitle}>Processing Failed</Text>
              {status?.transcriptionError && (
                <Text style={styles.errorText}>Transcription: {status.transcriptionError}</Text>
              )}
              {status?.analysisError && (
                <Text style={styles.errorText}>Analysis: {status.analysisError}</Text>
              )}
              <Pressable
                onPress={() => router.back()}
                style={({ pressed }) => [
                  styles.button,
                  { backgroundColor: colors.error },
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={[styles.buttonText, { color: colors.background }]}>Go Back</Text>
              </Pressable>
            </View>
          )}

          {/* Transcript Content */}
          {isComplete && data?.transcript && (
            <>
              <View style={styles.transcriptContainer}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={styles.transcriptTitle}>Full Transcript</Text>
                  <Pressable
                    onPress={handleCopyTranscript}
                    style={({ pressed }) => [
                      {
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 4,
                        backgroundColor: copiedFeedback ? colors.success : colors.primary,
                      },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Text style={{ color: colors.background, fontSize: 12, fontWeight: "600" }}>
                      {copiedFeedback ? "Copied!" : "Copy"}
                    </Text>
                  </Pressable>
                </View>
                <ScrollView style={{ maxHeight: 200, backgroundColor: colors.background, borderRadius: 4, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
                  <Text style={styles.transcriptText}>
                    {data.transcript.translatedTranscript || data.transcript.rawTranscript}
                  </Text>
                </ScrollView>
                {data.transcript.translatedTranscript && (
                  <Text style={styles.languageNote}>Translated from {data.recording.detectedLanguage}</Text>
                )}
              </View>

              {/* Speaker Info */}
              {data.transcript.speakerLabels && (
                <View style={styles.speakersContainer}>
                  <Text style={styles.speakersTitle}>Speakers</Text>
                  <Text style={styles.speakersText}>{data.recording.speakerCount} speaker(s) detected</Text>
                </View>
              )}

              {/* Action Buttons */}
              <View style={{ gap: 12 }}>
                <Pressable
                  onPress={() => router.push({ pathname: "./analysis", params: { recordingId: recordingId?.toString() } })}
                  style={({ pressed }) => [
                    styles.button,
                    styles.buttonPrimary,
                    pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                  ]}
                >
                  <Text style={styles.buttonText}>View Summary & Analysis</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.back()}
                  style={({ pressed }) => [
                    styles.button,
                    styles.buttonSecondary,
                    pressed && { opacity: 0.7 },
                  ]}
                >
                  <Text style={[styles.buttonText, styles.buttonSecondaryText]}>Back</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
