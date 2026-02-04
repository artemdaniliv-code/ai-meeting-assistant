import { ScrollView, Text, View, Pressable, FlatList } from "react-native";
import { useRouter } from "expo-router";

import { ScreenContainer } from "@/components/screen-container";

/**
 * Home Screen - AI Meeting Assistant
 *
 * Main entry point for the app with recent recordings and quick-access recording button.
 */
export default function HomeScreen() {
  const router = useRouter();
  const recentRecordings: any[] = []; // TODO: Fetch from database

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-4xl font-bold text-foreground">AI Meeting Assistant</Text>
            <Text className="text-base text-muted">
              Record, transcribe, and analyze conversations
            </Text>
          </View>

          {/* Quick Record Button */}
          <Pressable
            onPress={() => router.push("./record")}
            className="bg-primary px-6 py-4 rounded-2xl items-center justify-center active:opacity-80"
          >
            <Text className="text-background font-semibold text-lg">🎙️ Start Recording</Text>
          </Pressable>

          {/* Recent Recordings Section */}
          <View className="gap-3">
            <Text className="text-xl font-semibold text-foreground">Recent Recordings</Text>
            {recentRecordings.length === 0 ? (
              <View className="bg-surface rounded-lg p-6 items-center justify-center border border-border">
                <Text className="text-muted text-center">No recordings yet. Start by recording a meeting!</Text>
              </View>
            ) : (
              <FlatList
                data={recentRecordings}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => router.push({ pathname: "./transcript", params: { recordingId: item.id } })}
                    className="bg-surface rounded-lg p-4 border border-border active:opacity-70"
                  >
                    <Text className="text-foreground font-semibold">{item.title}</Text>
                    <Text className="text-muted text-sm mt-1">{item.duration}s • {item.speakerCount} speakers</Text>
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
