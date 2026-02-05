import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useRecording } from "@/contexts/recording-context";
import { useUploadRecording } from "@/hooks/use-upload-recording";
import * as Haptics from "expo-haptics";

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export default function RecordScreen() {
  const router = useRouter();
  const { state, startRecording, pauseRecording, resumeRecording, stopRecording, cancelRecording } = useRecording();

  const handleStartRecording = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await startRecording();
  };

  const handlePauseRecording = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await pauseRecording();
  };

  const handleResumeRecording = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await resumeRecording();
  };

  const { uploadRecording, isUploading, error: uploadError } = useUploadRecording();
  const [uploadingRecordingUri, setUploadingRecordingUri] = useState<string | null>(null);

  const handleStopRecording = async () => {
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
  };

  const handleCancelRecording = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await cancelRecording();
    router.back();
  };

  return (
    <ScreenContainer className="justify-center items-center p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center" }}>
        <View className="w-full max-w-sm gap-8">
          {/* Recording Status */}
          <View className="items-center gap-4">
            <Text className="text-4xl font-bold text-foreground">
              {state.isRecording ? "Recording..." : "Ready to Record"}
            </Text>
            <Text className="text-6xl font-bold text-primary">{formatTime(state.duration)}</Text>
          </View>

          {/* Waveform Placeholder */}
          <View className="w-full h-32 bg-surface rounded-lg border border-border flex items-center justify-center">
            {state.isRecording ? (
              <View className="flex-row gap-1 items-center justify-center h-full">
                {[...Array(20)].map((_, i) => (
                  <View
                    key={i}
                    className="bg-primary rounded-full"
                    style={{
                      width: 3,
                      height: Math.random() * 80 + 20,
                      opacity: state.isRecording ? 0.7 : 0.3,
                    }}
                  />
                ))}
              </View>
            ) : (
              <Text className="text-muted">Tap Start to begin recording</Text>
            )}
          </View>

          {/* Error Message */}
          {state.error && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error text-sm">{state.error}</Text>
            </View>
          )}

          {/* Upload Status */}
          {uploadError && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error text-sm">{uploadError}</Text>
            </View>
          )}

          {/* Control Buttons */}
          <View className="gap-3">
            {isUploading && (
              <View className="items-center justify-center gap-2">
                <ActivityIndicator size="large" color="#0a7ea4" />
                <Text className="text-muted">Uploading recording...</Text>
              </View>
            )}

            {!state.isRecording && !isUploading ? (
              <Pressable
                onPress={handleStartRecording}
                className="bg-primary px-6 py-4 rounded-full items-center justify-center active:opacity-80"
              >
                <Text className="text-background font-semibold text-lg">Start Recording</Text>
              </Pressable>
            ) : state.isRecording && !isUploading ? (
              <>
                <Pressable
                  onPress={state.isPaused ? handleResumeRecording : handlePauseRecording}
                  className="bg-warning px-6 py-4 rounded-full items-center justify-center active:opacity-80"
                >
                  <Text className="text-background font-semibold text-lg">
                    {state.isPaused ? "Resume" : "Pause"}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleStopRecording}
                  className="bg-success px-6 py-4 rounded-full items-center justify-center active:opacity-80"
                >
                  <Text className="text-background font-semibold text-lg">Stop Recording</Text>
                </Pressable>
              </>
            ) : null}

            {state.isRecording && (
              <Pressable
                onPress={handleCancelRecording}
                className="bg-error px-6 py-4 rounded-full items-center justify-center active:opacity-80"
              >
                <Text className="text-background font-semibold text-lg">Cancel</Text>
              </Pressable>
            )}
          </View>

          {/* Back Button */}
          {!state.isRecording && (
            <Pressable
              onPress={() => router.back()}
              className="px-6 py-3 rounded-full items-center justify-center border border-border active:opacity-70"
            >
              <Text className="text-foreground font-semibold">Back</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
