import React from "react";
import { View, Text, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";

export default function AnalysisScreen() {
  const router = useRouter();

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Summary & Analysis</Text>
            <Text className="text-base text-muted">AI-powered insights from your recording</Text>
          </View>

          {/* Summary Section */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-lg font-semibold text-foreground">Summary</Text>
            <Text className="text-foreground leading-relaxed">
              Summary content will appear here after AI analysis...
            </Text>
          </View>

          {/* Key Points Section */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-lg font-semibold text-foreground">Key Points</Text>
            <Text className="text-muted text-sm">Key points will be extracted and displayed here...</Text>
          </View>

          {/* Action Items Section */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-lg font-semibold text-foreground">Action Items</Text>
            <Text className="text-muted text-sm">Action items with speaker attribution will appear here...</Text>
          </View>

          {/* Sentiment Section */}
          <View className="bg-surface rounded-lg p-4 border border-border gap-2">
            <Text className="text-lg font-semibold text-foreground">Sentiment</Text>
            <Text className="text-muted text-sm">Overall sentiment analysis will be displayed here...</Text>
          </View>

          {/* Action Buttons */}
          <View className="gap-3">
            <Pressable
              onPress={() => router.back()}
              className="px-6 py-3 rounded-lg items-center justify-center border border-border active:opacity-70"
            >
              <Text className="text-foreground font-semibold">Back</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
