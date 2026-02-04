# AI Meeting Assistant - Mobile App Design

## Overview

The AI Meeting Assistant is an Android mobile app that transforms voice conversations into actionable intelligence. Users record meetings or conversations directly through their device microphone, and the app automatically transcribes, identifies speakers, translates to English, and generates AI-powered summaries and insights.

## Screen List

The app consists of five primary screens designed for intuitive one-handed usage in portrait orientation:

1. **Home Screen** — Main entry point with quick-access recording button and list of recent recordings
2. **Recording Screen** — Active recording interface with real-time waveform visualization and elapsed time
3. **Transcript Detail Screen** — Full transcript with speaker identification, timestamps, and speaker-colored text
4. **Summary & Analysis Screen** — AI-generated summary, key points, action items, and sentiment analysis
5. **Settings Screen** — Language preferences, API configuration, and app settings

## Primary Content and Functionality

### Home Screen
- **Content**: List of past recordings with thumbnail metadata (date, duration, number of speakers, language detected)
- **Functionality**: 
  - Tap to view transcript or summary
  - Swipe to delete recording
  - Floating Action Button (FAB) to start new recording
  - Search/filter past recordings by date or content

### Recording Screen
- **Content**: 
  - Large, animated waveform visualization showing real-time audio input
  - Elapsed time counter (MM:SS format)
  - Recording status indicator ("Recording...", "Processing...", etc.)
  - Speaker count (detected in real-time if possible)
- **Functionality**:
  - Start/Pause/Stop recording with haptic feedback
  - Cancel recording (discard without saving)
  - Microphone level indicator

### Transcript Detail Screen
- **Content**:
  - Full transcript with speaker labels (Speaker A, Speaker B, etc.)
  - Timestamps for each speaker turn
  - Color-coded speaker text (each speaker has a unique color)
  - Language indicator (e.g., "Detected: Spanish → Translated to English")
- **Functionality**:
  - Scroll through transcript
  - Tap speaker name to highlight all their contributions
  - Copy transcript to clipboard
  - Share transcript as text file

### Summary & Analysis Screen
- **Content**:
  - **Summary**: 2-3 paragraph concise overview of the conversation
  - **Key Points**: Bulleted list of main discussion topics
  - **Action Items**: Extracted tasks with assigned speakers (if identifiable)
  - **Sentiment**: Overall tone (positive, neutral, negative) with breakdown by speaker
- **Functionality**:
  - Tap to expand/collapse each section
  - Copy individual sections
  - Share summary as text or PDF

### Settings Screen
- **Content**:
  - Language preferences (input language auto-detection toggle)
  - API key configuration (AssemblyAI, OpenAI)
  - Storage settings (local storage usage)
  - About and version info
- **Functionality**:
  - Update API keys securely
  - Clear cache or all recordings
  - Toggle dark/light mode

## Key User Flows

### Flow 1: Record and Transcribe
1. User taps FAB on Home Screen → Recording Screen opens
2. User taps "Start Recording" → microphone activates, waveform animates
3. User speaks (meeting happens)
4. User taps "Stop Recording" → app uploads audio to AssemblyAI
5. Transcript appears on Transcript Detail Screen with speaker labels
6. User can scroll through or tap "View Summary"

### Flow 2: View Summary and Extract Tasks
1. User on Transcript Detail Screen taps "Summary & Analysis"
2. Summary Screen loads with AI-generated content
3. User reviews key points and action items
4. User taps "Share" to send summary via email or messaging

### Flow 3: Search Past Recordings
1. User on Home Screen scrolls through list or uses search bar
2. User taps a past recording
3. App loads transcript and summary from local storage
4. User can re-generate summary if needed

## Color Choices

The app uses a professional, accessible color palette suitable for long-form content reading:

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| **Primary** | Teal | #0a7ea4 | Buttons, FAB, active states |
| **Background** | White (Light) / Dark Slate (Dark) | #ffffff / #151718 | Screen backgrounds |
| **Surface** | Light Gray (Light) / Charcoal (Dark) | #f5f5f5 / #1e2022 | Cards, transcript containers |
| **Foreground** | Dark Gray (Light) / Off-White (Dark) | #11181C / #ECEDEE | Primary text |
| **Muted** | Medium Gray | #687076 / #9BA1A6 | Secondary text, timestamps |
| **Border** | Light Border (Light) / Dark Border (Dark) | #E5E7EB / #334155 | Dividers, card borders |
| **Speaker A** | Blue | #3B82F6 | Speaker A text in transcript |
| **Speaker B** | Purple | #8B5CF6 | Speaker B text in transcript |
| **Speaker C** | Orange | #F97316 | Speaker C text in transcript |
| **Speaker D** | Green | #10B981 | Speaker D text in transcript |
| **Success** | Green | #22C55E | Completion states |
| **Error** | Red | #EF4444 | Error messages |

## Technical Implementation Notes

- **Audio Recording**: Uses `expo-audio` for high-quality microphone input
- **Transcription**: AssemblyAI API with `speaker_labels=true` and `language_detection=true`
- **Translation & Analysis**: OpenAI GPT-4o for semantic processing
- **Storage**: Local AsyncStorage for metadata; TiDB for persistent transcript storage
- **UI Framework**: React Native with NativeWind (Tailwind CSS)
- **State Management**: React Context + AsyncStorage for local persistence
