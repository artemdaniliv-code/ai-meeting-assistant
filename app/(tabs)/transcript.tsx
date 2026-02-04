import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";

export default function TranscriptScreen() {
  const router = useRouter();
  const { recordingUri, recordingId } = useLocalSearchParams();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // TODO: Implement transcription logic
    // 1. Upload audio to S3
    // 2. Call AssemblyAI for transcription with speaker diarization
    // 3. Process results and display
    setIsLoading(false);
  }, [recordingUri, recordingId]);

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Transcript</Text>
            <Text className="text-base text-muted">
              {recordingUri ? "Processing your recording..." : "Loading transcript..."}
            </Text>
          </View>

          {/* Loading State */}
          {isLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color="#0a7ea4" />
              <Text className="text-muted mt-4">Transcribing audio...</Text>
            </View>
          ) : (
            <>
              {/* Transcript Content */}
              <View className="bg-surface rounded-lg p-4 border border-border">
                <Text className="text-foreground leading-relaxed">
                  Transcript content will appear here after processing...
                </Text>
              </View>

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
