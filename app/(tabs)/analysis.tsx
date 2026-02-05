import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useRecordingStatus } from "@/hooks/use-recording-status";

export default function AnalysisScreen() {
  const router = useRouter();
  const { recordingId: recordingIdParam } = useLocalSearchParams();
  const recordingId = recordingIdParam ? parseInt(recordingIdParam as string) : null;

  const { data, isComplete } = useRecordingStatus(recordingId);

  const analysis = data?.analysis;
  const keyPoints = analysis?.keyPoints ? JSON.parse(analysis.keyPoints) : [];
  const actionItems = analysis?.actionItems ? JSON.parse(analysis.actionItems) : [];

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Summary & Analysis</Text>
            <Text className="text-base text-muted">AI-powered insights from your recording</Text>
          </View>

          {isComplete && analysis ? (
            <>
              {/* Summary Section */}
              <View className="bg-surface rounded-lg p-4 border border-border gap-2">
                <Text className="text-lg font-semibold text-foreground">Summary</Text>
                <Text className="text-foreground leading-relaxed text-sm">{analysis.summary}</Text>
              </View>

              {/* Sentiment Section */}
              <View className="bg-surface rounded-lg p-4 border border-border gap-2">
                <Text className="text-lg font-semibold text-foreground">Overall Sentiment</Text>
                <View className="flex-row items-center gap-2">
                  <View
                    className={`w-3 h-3 rounded-full ${
                      analysis.sentiment === "positive"
                        ? "bg-success"
                        : analysis.sentiment === "negative"
                          ? "bg-error"
                          : "bg-warning"
                    }`}
                  />
                  <Text className="text-foreground font-semibold capitalize">{analysis.sentiment}</Text>
                </View>
              </View>

              {/* Key Points Section */}
              {keyPoints.length > 0 && (
                <View className="bg-surface rounded-lg p-4 border border-border gap-3">
                  <Text className="text-lg font-semibold text-foreground">Key Points</Text>
                  {keyPoints.map((point: string, index: number) => (
                    <View key={index} className="flex-row gap-3">
                      <Text className="text-primary font-bold">{index + 1}.</Text>
                      <Text className="text-foreground text-sm flex-1">{point}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Action Items Section */}
              {actionItems.length > 0 && (
                <View className="bg-surface rounded-lg p-4 border border-border gap-3">
                  <Text className="text-lg font-semibold text-foreground">Action Items</Text>
                  {actionItems.map(
                    (
                      item: {
                        item: string;
                        assignedTo?: string;
                      },
                      index: number
                    ) => (
                      <View key={index} className="gap-1">
                        <View className="flex-row gap-2">
                          <Text className="text-primary">•</Text>
                          <Text className="text-foreground text-sm flex-1">{item.item}</Text>
                        </View>
                        {item.assignedTo && (
                          <Text className="text-muted text-xs ml-5">Assigned to: {item.assignedTo}</Text>
                        )}
                      </View>
                    )
                  )}
                </View>
              )}

              {/* Action Buttons */}
              <View className="gap-3">
                <Pressable
                  onPress={() => router.back()}
                  className="px-6 py-3 rounded-lg items-center justify-center border border-border active:opacity-70"
                >
                  <Text className="text-foreground font-semibold">Back to Transcript</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push("/(tabs)")}
                  className="px-6 py-3 rounded-lg items-center justify-center border border-border active:opacity-70"
                >
                  <Text className="text-foreground font-semibold">Back to Home</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-muted text-center">Loading analysis...</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
