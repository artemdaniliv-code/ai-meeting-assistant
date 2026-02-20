# AI Meeting Assistant - Setup Guide for Developers

## Project Overview

An Android mobile app for AI-powered meeting transcription with speaker diarization, multi-language support, automatic translation to English, and AI-generated summaries/analysis.

**Tech Stack:**
- **Frontend**: React Native with Expo, TypeScript, React Navigation
- **Backend**: Node.js, Express, TiDB database
- **APIs**: AssemblyAI (transcription), Anthropic Claude (AI analysis)
- **Audio**: expo-audio for recording, expo-keep-awake for screen lock
- **Styling**: NativeWind (Tailwind CSS)

## Quick Start

### Prerequisites
- Node.js 18+ and pnpm
- Android device or emulator with Expo Go app
- API keys (see Environment Variables section)

### Installation

```bash
cd ai-meeting-assistant
pnpm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
# AssemblyAI API key (for transcription with speaker diarization)
ASSEMBLY_AI_KEY=your_assembly_ai_key_here

# Anthropic API key (for AI analysis and translation)
ANTHROPIC_API_KEY=your_anthropic_key_here

# Database connection (TiDB)
DATABASE_URL=your_tidb_connection_string

# Server configuration
NODE_ENV=development
PORT=3000
```

### Running the App

**Development mode** (runs both backend and mobile dev server):
```bash
pnpm dev
```

This starts:
- Backend API server on `http://localhost:3000`
- Metro bundler for React Native on `http://localhost:8081`

**Testing on Android device:**
1. Install Expo Go from Google Play Store
2. Run: `pnpm qr` to generate QR code
3. Scan QR code with Expo Go
4. App will load on your device

## Project Structure

```
ai-meeting-assistant/
├── app/                          # Expo Router screens
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Tab navigation
│   │   ├── index.tsx            # Home screen (recent recordings)
│   │   ├── record.tsx           # Recording screen with waveform
│   │   ├── transcript.tsx       # Transcript display with copy button
│   │   ├── analysis.tsx         # AI summary, key points, action items
│   │   └── search.tsx           # Full-text search across transcripts
│   └── _layout.tsx              # Root layout with providers
├── components/
│   ├── screen-container.tsx     # SafeArea wrapper for all screens
│   ├── haptic-tab.tsx           # Tab button with haptic feedback
│   └── ui/
│       └── icon-symbol.tsx      # Icon mappings
├── contexts/
│   └── RecordingContext.tsx     # Audio recording state management
├── hooks/
│   ├── use-recording-status.ts  # Poll recording/transcription status
│   ├── use-colors.ts            # Theme colors
│   └── use-color-scheme.ts      # Dark/light mode detection
├── lib/
│   ├── utils.ts                 # Utility functions (cn)
│   ├── trpc.ts                  # API client
│   └── theme-provider.tsx       # Global theme context
├── server/
│   ├── src/
│   │   ├── services/
│   │   │   ├── transcription.service.ts   # AssemblyAI integration
│   │   │   ├── analysis.service.ts        # Claude AI analysis
│   │   │   └── search.service.ts          # Full-text search
│   │   ├── db/
│   │   │   └── schema.ts                  # Database tables
│   │   ├── routes/
│   │   │   └── recordings.routes.ts       # API endpoints
│   │   └── _core/
│   │       └── index.ts                   # Server entry point
│   └── README.md                # Backend documentation
├── assets/
│   └── images/
│       ├── icon.png             # App icon
│       ├── splash-icon.png      # Splash screen
│       └── favicon.png          # Web favicon
├── app.config.ts                # Expo configuration
├── package.json                 # Dependencies
├── tailwind.config.js           # Tailwind configuration
├── theme.config.js              # Color tokens
└── tsconfig.json                # TypeScript configuration
```

## Key Features

### 1. Audio Recording (app/contexts/RecordingContext.tsx)
- Records audio directly from device microphone
- Screen stays on during recording (expo-keep-awake)
- Haptic feedback on start/stop
- Persistent recording indicator with elapsed time
- Automatic file upload to backend after recording stops

### 2. Transcription (server/src/services/transcription.service.ts)
- Uses AssemblyAI universal-2 model (supports 99+ languages)
- Speaker diarization: identifies who said what
- Automatic language detection
- Webhook-based polling for transcription status

### 3. AI Analysis (server/src/services/analysis.service.ts)
- Anthropic Claude Haiku for analysis
- Generates: summary, key points, action items, sentiment
- Automatic translation to English (if original language isn't English)
- Stores results in database

### 4. Search (server/src/services/search.service.ts)
- Full-text search across transcripts, summaries, key points
- Filters by date range, speaker count, sentiment
- Keyword highlighting in results
- Real-time suggestions

### 5. Offline Support (app/hooks/use-recording-status.ts)
- AsyncStorage caching of recent recordings
- Works without internet for reviewing past recordings
- Auto-syncs when connection restored

### 6. Export Capabilities (app/(tabs)/transcript.tsx)
- Copy full transcript to clipboard
- Share via native share sheet
- Export as text or HTML

## API Endpoints

All endpoints require the recording ID in the URL or body.

### POST /api/recordings/upload
Upload audio file and create recording entry.

**Request:**
```json
{
  "fileName": "meeting.wav",
  "fileSize": 1024000,
  "duration": 300,
  "language": "en"
}
```

**Response:**
```json
{
  "recordingId": 1,
  "uploadUrl": "s3://...",
  "expiresIn": 3600
}
```

### GET /api/recordings/:id/status
Get recording, transcription, and analysis status.

**Response:**
```json
{
  "recording": { ... },
  "transcriptionStatus": "completed",
  "transcriptionError": null,
  "analysisStatus": "completed",
  "analysisError": null,
  "transcript": { ... },
  "analysis": { ... }
}
```

### POST /api/recordings/:id/transcribe
Manually trigger transcription (usually automatic after upload).

### POST /api/recordings/:id/analyze
Manually trigger AI analysis.

### GET /api/search
Search across transcripts.

**Query params:**
- `q`: Search query
- `startDate`: ISO date string
- `endDate`: ISO date string
- `speakerCount`: Number of speakers
- `sentiment`: positive, negative, neutral

## Database Schema

### recordings
- id, fileName, duration, uploadedAt, detectedLanguage, speakerCount

### transcripts
- id, recordingId, rawTranscript, translatedTranscript, speakerLabels, createdAt

### analyses
- id, recordingId, summary, keyPoints, actionItems, sentiment, createdAt

### tags
- id, recordingId, name, color, createdAt

## Testing

Run tests:
```bash
pnpm test
```

Tests use vitest and mock AssemblyAI/Anthropic APIs.

## Troubleshooting

### App won't start
1. Clear cache: `rm -rf node_modules .expo dist`
2. Reinstall: `pnpm install`
3. Check API keys in `.env`

### Recording not uploading
1. Check internet connection
2. Verify API server is running: `curl http://localhost:3000/health`
3. Check server logs for errors

### Transcription fails
1. Verify AssemblyAI API key is valid
2. Check AssemblyAI account has credits
3. Verify audio file is valid WAV/MP3

### Analysis not generating
1. Verify Anthropic API key is valid
2. Check Anthropic account has credits
3. Ensure transcription completed successfully first

## Performance Optimization

- Audio recording uses native expo-audio (hardware-accelerated)
- UI uses React.memo and useMemo to prevent unnecessary re-renders
- AsyncStorage for offline caching reduces API calls
- Polling stops automatically after transcription/analysis complete
- FlatList for recording lists (never ScrollView with .map())

## Security Notes

- API keys stored in `.env` (never commit to git)
- Audio files uploaded to S3 with signed URLs
- Database uses TLS encryption
- User data isolated per device

## Deployment

See `server/README.md` for backend deployment instructions.

For mobile app distribution:
1. Build APK: `eas build --platform android`
2. Submit to Google Play Store

## Support

For issues or questions:
1. Check logs: `pnpm dev` shows all errors
2. Review error messages in app (red banner at top)
3. Check API server health: `curl http://localhost:3000/health`

## Next Steps for Testing

1. **Basic Recording**: Record a short 30-second meeting
2. **Transcription**: Wait for transcription to complete (1-2 min)
3. **Analysis**: Verify summary and key points generate
4. **Search**: Search for keywords from the transcript
5. **Export**: Copy transcript to clipboard and paste elsewhere
6. **Multi-language**: Record in different language, verify translation
7. **Speaker Diarization**: Record with multiple speakers, verify labels

---

**Last Updated**: Feb 15, 2026
**Version**: 1.0.0
