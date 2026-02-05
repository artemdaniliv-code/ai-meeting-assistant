import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useRecordingStatus } from "@/hooks/use-recording-status";

export default function TranscriptScreen() {
  const router = useRouter();
  const { recordingUri, recordingId: recordingIdParam } = useLocalSearchParams();
  const recordingId = recordingIdParam ? parseInt(recordingIdParam as string) : null;

  const { status, data, isLoading, error, isProcessing, isComplete, hasFailed } = useRecordingStatus(recordingId);

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Transcript</Text>
            <Text className="text-base text-muted">
              {isProcessing ? "Processing your recording..." : "Your meeting transcript"}
            </Text>
          </View>

          {/* Loading/Processing State */}
          {(isLoading || isProcessing) && (
            <View className="flex-1 items-center justify-center gap-4">
              <ActivityIndicator size="large" color="#0a7ea4" />
              <Text className="text-muted text-center">
                {status?.transcriptionStatus === "pending" ? "Transcribing audio..." : "Processing..."}
              </Text>
              {status && (
                <Text className="text-xs text-muted text-center">
                  Transcription: {status.transcriptionStatus} | Analysis: {status.analysisStatus}
                </Text>
              )}
            </View>
          )}

          {/* Error State */}
          {hasFailed && (
            <View className="bg-error/10 border border-error rounded-lg p-4 gap-2">
              <Text className="text-error font-semibold">Processing Failed</Text>
              {status?.transcriptionError && (
                <Text className="text-error text-sm">Transcription: {status.transcriptionError}</Text>
              )}
              {status?.analysisError && (
                <Text className="text-error text-sm">Analysis: {status.analysisError}</Text>
              )}
              <Pressable
                onPress={() => router.back()}
                className="bg-error px-4 py-2 rounded-lg items-center justify-center mt-2 active:opacity-80"
              >
                <Text className="text-background font-semibold text-sm">Go Back</Text>
              </Pressable>
            </View>
          )}

          {/* Transcript Content */}
          {isComplete && data?.transcript && (
            <>
              <View className="bg-surface rounded-lg p-4 border border-border gap-3">
                <Text className="text-lg font-semibold text-foreground">Full Transcript</Text>
                <ScrollView className="max-h-64 bg-background rounded border border-border p-3">
                  <Text className="text-foreground text-sm leading-relaxed">
                    {data.transcript.translatedTranscript || data.transcript.rawTranscript}
                  </Text>
                </ScrollView>
                {data.transcript.translatedTranscript && (
                  <Text className="text-xs text-muted">Translated from {data.recording.detectedLanguage}</Text>
                )}
              </View>

              {/* Speaker Info */}
              {data.transcript.speakerLabels && (
                <View className="bg-surface rounded-lg p-4 border border-border gap-2">
                  <Text className="text-lg font-semibold text-foreground">Speakers</Text>
                  <Text className="text-foreground text-sm">{data.recording.speakerCount} speaker(s) detected</Text>
                </View>
              )}

              {/* Action Buttons */}
              <View className="gap-3">
                <Pressable
                  onPress={() => router.push("./analysis")}
                  className="bg-primary px-6 py-3 rounded-lg items-center justify-center active:opacity-80"
                >
                  <Text className="text-background font-semibold">View Summary & Analysis</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.back()}
                  className="px-6 py-3 rounded-lg items-center justify-center border border-border active:opacity-70"
                >
                  <Text className="text-foreground font-semibold">Back</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
