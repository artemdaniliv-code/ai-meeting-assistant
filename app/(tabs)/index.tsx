import { ScrollView, Text, View, Pressable, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { ScreenContainer } from "@/components/screen-container";
import { useFetchRecordings } from "@/hooks/use-fetch-recordings";
import { useColors } from "@/hooks/use-colors";

/**
 * Home Screen - AI Meeting Assistant
 *
 * Main entry point for the app with recent recordings and quick-access recording button.
 */
export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { recordings, loading, error, refetch } = useFetchRecordings();
  const [refreshing, setRefreshing] = useState(false);

  // Refetch recordings when screen is focused
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
      >
        <View className="flex-1 gap-6 p-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-4xl font-bold text-foreground">AI Meeting Assistant</Text>
            <Text className="text-base text-muted">Record, transcribe, and analyze conversations</Text>
          </View>

          {/* Quick Record Button */}
          <Pressable
            onPress={() => router.push("./record")}
            style={({ pressed }) => [
              {
                backgroundColor: colors.primary,
                paddingHorizontal: 24,
                paddingVertical: 16,
                borderRadius: 24,
                alignItems: "center",
                justifyContent: "center",
              },
              pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
            ]}
          >
            <Text style={{ color: colors.background, fontWeight: "600", fontSize: 16 }}>🎙️ Start Recording</Text>
          </Pressable>

          {/* Recent Recordings Section */}
          <View className="gap-3">
            <Text className="text-xl font-semibold text-foreground">Recent Recordings</Text>

            {error && (
              <View style={{ backgroundColor: colors.error + "1A", borderWidth: 1, borderColor: colors.error, borderRadius: 8, padding: 12 }}>
                <Text style={{ color: colors.error, fontSize: 14 }}>Error: {error}</Text>
              </View>
            )}

            {loading && recordings.length === 0 ? (
              <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 32 }}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={{ color: colors.muted, marginTop: 12 }}>Loading recordings...</Text>
              </View>
            ) : recordings.length === 0 ? (
              <View style={{ backgroundColor: colors.surface, borderRadius: 8, padding: 24, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border }}>
                <Text style={{ color: colors.muted, textAlign: "center" }}>No recordings yet. Start by recording a meeting!</Text>
              </View>
            ) : (
              <FlatList
                data={recordings}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => router.push({ pathname: "./transcript", params: { recordingId: item.id } })}
                    style={({ pressed }) => [
                      {
                        backgroundColor: colors.surface,
                        borderRadius: 8,
                        padding: 16,
                        borderWidth: 1,
                        borderColor: colors.border,
                        marginBottom: 8,
                      },
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <Text style={{ color: colors.foreground, fontWeight: "600", fontSize: 16 }}>{item.title}</Text>
                    <Text style={{ color: colors.muted, fontSize: 13, marginTop: 4 }}>
                      {item.duration}s • {item.speakerCount} speaker{item.speakerCount !== 1 ? "s" : ""} • {formatDate(item.createdAt)}
                    </Text>
                  </Pressable>
                )}
              />
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
