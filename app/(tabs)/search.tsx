import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, TextInput, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useSearch } from "@/hooks/use-search";
import * as Haptics from "expo-haptics";

export default function SearchScreen() {
  const router = useRouter();
  const { query, results, isLoading, error, suggestions, debouncedSearch, debouncedGetSuggestions, clearSearch } =
    useSearch();
  const [inputValue, setInputValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleChangeText = (text: string) => {
    setInputValue(text);
    if (text.length > 0) {
      debouncedGetSuggestions(text);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      clearSearch();
    }
  };

  const handleSearch = (searchQuery: string) => {
    if (searchQuery.trim().length > 0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      debouncedSearch(searchQuery);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionPress = (suggestion: string) => {
    setInputValue(suggestion);
    handleSearch(suggestion);
  };

  const handleResultPress = (recordingId: number) => {
    router.push({
      pathname: "./transcript",
      params: { recordingId: recordingId.toString() },
    });
  };

  const getMatchTypeLabel = (matchType: string) => {
    switch (matchType) {
      case "transcript":
        return "Transcript";
      case "summary":
        return "Summary";
      case "keypoint":
        return "Key Point";
      case "actionitem":
        return "Action Item";
      default:
        return matchType;
    }
  };

  const getMatchTypeColor = (matchType: string) => {
    switch (matchType) {
      case "transcript":
        return "bg-blue-100";
      case "summary":
        return "bg-green-100";
      case "keypoint":
        return "bg-purple-100";
      case "actionitem":
        return "bg-orange-100";
      default:
        return "bg-gray-100";
    }
  };

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 gap-6">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Search</Text>
            <Text className="text-base text-muted">Find keywords across all transcripts</Text>
          </View>

          {/* Search Input */}
          <View className="gap-2">
            <TextInput
              value={inputValue}
              onChangeText={handleChangeText}
              onSubmitEditing={() => handleSearch(inputValue)}
              placeholder="Search transcripts, summaries, action items..."
              placeholderTextColor="#687076"
              returnKeyType="search"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            />
            {inputValue.length > 0 && (
              <Pressable
                onPress={() => {
                  setInputValue("");
                  clearSearch();
                  setShowSuggestions(false);
                }}
                className="self-end px-3 py-1 active:opacity-70"
              >
                <Text className="text-primary text-sm font-semibold">Clear</Text>
              </Pressable>
            )}
          </View>

          {/* Suggestions */}
          {showSuggestions && suggestions.length > 0 && (
            <View className="bg-surface rounded-lg border border-border overflow-hidden">
              {suggestions.map((suggestion, index) => (
                <Pressable
                  key={index}
                  onPress={() => handleSuggestionPress(suggestion)}
                  className="px-4 py-3 border-b border-border active:bg-background"
                >
                  <Text className="text-foreground text-sm">{suggestion}</Text>
                </Pressable>
              ))}
            </View>
          )}

          {/* Search Results */}
          {isLoading && (
            <View className="flex-1 items-center justify-center gap-2">
              <ActivityIndicator size="large" color="#0a7ea4" />
              <Text className="text-muted">Searching...</Text>
            </View>
          )}

          {error && (
            <View className="bg-error/10 border border-error rounded-lg p-4">
              <Text className="text-error text-sm">{error}</Text>
            </View>
          )}

          {!isLoading && !error && query && results.length === 0 && (
            <View className="flex-1 items-center justify-center gap-2">
              <Text className="text-muted text-center">No results found for "{query}"</Text>
              <Text className="text-muted text-xs text-center">Try different keywords or check your spelling</Text>
            </View>
          )}

          {!isLoading && results.length > 0 && (
            <View className="gap-3">
              <Text className="text-sm text-muted">
                Found {results.length} result{results.length !== 1 ? "s" : ""}
              </Text>

              {results.map((result, index) => (
                <Pressable
                  key={index}
                  onPress={() => handleResultPress(result.recordingId)}
                  className="bg-surface border border-border rounded-lg p-4 gap-2 active:opacity-70"
                >
                  {/* Match Type Badge */}
                  <View className="flex-row items-center gap-2 mb-1">
                    <View className={`${getMatchTypeColor(result.matchType)} px-2 py-1 rounded`}>
                      <Text className="text-xs font-semibold text-foreground">
                        {getMatchTypeLabel(result.matchType)}
                      </Text>
                    </View>
                    <Text className="text-xs text-muted">
                      {new Date(result.recordingDate).toLocaleDateString()}
                    </Text>
                  </View>

                  {/* Recording Title */}
                  <Text className="text-base font-semibold text-foreground" numberOfLines={1}>
                    {result.recordingTitle}
                  </Text>

                  {/* Context Snippet */}
                  <View className="bg-background rounded p-2">
                    <Text className="text-sm text-foreground leading-relaxed" numberOfLines={3}>
                      {result.context.substring(0, result.highlightStart)}
                      <Text className="bg-primary/20 font-bold">{result.matchText}</Text>
                      {result.context.substring(result.highlightEnd)}
                    </Text>
                  </View>

                  {/* Metadata */}
                  <View className="flex-row gap-3 mt-2">
                    <Text className="text-xs text-muted">
                      {result.speakerCount} speaker{result.speakerCount !== 1 ? "s" : ""}
                    </Text>
                    {result.detectedLanguage && (
                      <Text className="text-xs text-muted">Language: {result.detectedLanguage.toUpperCase()}</Text>
                    )}
                  </View>
                </Pressable>
              ))}
            </View>
          )}

          {/* Empty State */}
          {!isLoading && query === "" && results.length === 0 && (
            <View className="flex-1 items-center justify-center gap-4">
              <Text className="text-3xl">🔍</Text>
              <Text className="text-lg font-semibold text-foreground text-center">Start Searching</Text>
              <Text className="text-muted text-center text-sm">
                Enter keywords to search across all your meeting transcripts, summaries, and action items.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
