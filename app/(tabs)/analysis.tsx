import React from "react";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useRecordingStatus } from "@/hooks/use-recording-status";
import { useColors } from "@/hooks/use-colors";

export default function AnalysisScreen() {
  const router = useRouter();
  const colors = useColors();
  const { recordingId: recordingIdParam } = useLocalSearchParams();
  const recordingId = recordingIdParam ? parseInt(recordingIdParam as string) : null;

  const { data, isComplete } = useRecordingStatus(recordingId);

  const analysis = data?.analysis;
  const keyPoints = analysis?.keyPoints ? JSON.parse(analysis.keyPoints) : [];
  const actionItems = analysis?.actionItems ? JSON.parse(analysis.actionItems) : [];

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      gap: 24,
    },
    header: {
      gap: 8,
    },
    headerTitle: {
      fontSize: 32,
      fontWeight: "bold",
      color: colors.foreground,
    },
    headerSubtitle: {
      fontSize: 16,
      color: colors.muted,
    },
    section: {
      backgroundColor: colors.surface,
      borderRadius: 8,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.foreground,
    },
    sectionText: {
      color: colors.foreground,
      fontSize: 14,
      lineHeight: 20,
    },
    sentimentContainer: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    sentimentDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    sentimentText: {
      color: colors.foreground,
      fontWeight: "600",
      textTransform: "capitalize",
    },
    keyPointItem: {
      flexDirection: "row",
      gap: 12,
    },
    keyPointNumber: {
      color: colors.primary,
      fontWeight: "bold",
    },
    keyPointText: {
      color: colors.foreground,
      fontSize: 14,
      flex: 1,
    },
    actionItemContainer: {
      gap: 4,
    },
    actionItemRow: {
      flexDirection: "row",
      gap: 8,
    },
    actionItemBullet: {
      color: colors.primary,
    },
    actionItemText: {
      color: colors.foreground,
      fontSize: 14,
      flex: 1,
    },
    actionItemAssignee: {
      color: colors.muted,
      fontSize: 12,
      marginLeft: 20,
    },
    button: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonText: {
      color: colors.foreground,
      fontWeight: "600",
      fontSize: 16,
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    loadingText: {
      color: colors.muted,
      textAlign: "center",
    },
  });

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24 }}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Summary & Analysis</Text>
            <Text style={styles.headerSubtitle}>AI-powered insights from your recording</Text>
          </View>

          {isComplete && analysis ? (
            <>
              {/* Summary Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Summary</Text>
                <Text style={styles.sectionText}>{analysis.summary}</Text>
              </View>

              {/* Sentiment Section */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Overall Sentiment</Text>
                <View style={styles.sentimentContainer}>
                  <View
                    style={[
                      styles.sentimentDot,
                      {
                        backgroundColor:
                          analysis.sentiment === "positive"
                            ? colors.success
                            : analysis.sentiment === "negative"
                              ? colors.error
                              : colors.warning,
                      },
                    ]}
                  />
                  <Text style={styles.sentimentText}>{analysis.sentiment}</Text>
                </View>
              </View>

              {/* Key Points Section */}
              {keyPoints.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Key Points</Text>
                  {keyPoints.map((point: string, index: number) => (
                    <View key={index} style={styles.keyPointItem}>
                      <Text style={styles.keyPointNumber}>{index + 1}.</Text>
                      <Text style={styles.keyPointText}>{point}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Action Items Section */}
              {actionItems.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Action Items</Text>
                  {actionItems.map(
                    (
                      item: {
                        item: string;
                        assignedTo?: string;
                      },
                      index: number
                    ) => (
                      <View key={index} style={styles.actionItemContainer}>
                        <View style={styles.actionItemRow}>
                          <Text style={styles.actionItemBullet}>•</Text>
                          <Text style={styles.actionItemText}>{item.item}</Text>
                        </View>
                        {item.assignedTo && (
                          <Text style={styles.actionItemAssignee}>Assigned to: {item.assignedTo}</Text>
                        )}
                      </View>
                    )
                  )}
                </View>
              )}

              {/* Action Buttons */}
              <View style={{ gap: 12 }}>
                <Pressable
                  onPress={() => router.back()}
                  style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.buttonText}>Back to Transcript</Text>
                </Pressable>

                <Pressable
                  onPress={() => router.push("/(tabs)")}
                  style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.buttonText}>Back to Home</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading analysis...</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
