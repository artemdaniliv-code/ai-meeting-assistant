# AI Meeting Assistant - Project TODO

## Core Features

### Phase 1: Audio Recording & Setup
- [x] Set up audio recording with `expo-audio`
- [x] Create Recording Screen UI with waveform visualization
- [x] Implement record/pause/stop/cancel functionality
- [x] Add haptic feedback for recording controls
- [x] Request microphone permissions on Android

### Phase 2: Transcription & Speaker Diarization
- [x] Integrate AssemblyAI API
- [x] Implement audio upload to AssemblyAI
- [x] Handle speaker diarization (`speaker_labels=true`)
- [x] Implement language detection
- [x] Create Transcript Detail Screen with speaker-colored text
- [x] Add timestamp display for each speaker turn

### Phase 3: Translation & AI Analysis
- [x] Integrate Anthropic Claude API
- [x] Implement automatic translation to English
- [x] Generate summary from transcript
- [x] Extract key points
- [x] Extract action items with speaker attribution
- [x] Analyze sentiment and tone
- [x] Create Summary & Analysis Screen

### Phase 4: Data Persistence & Management
- [ ] Set up TiDB database for storing transcripts
- [ ] Implement local AsyncStorage for metadata
- [ ] Create Home Screen with recording list
- [ ] Implement search/filter functionality
- [ ] Add delete recording functionality
- [ ] Implement share transcript/summary feature

### Phase 5: UI Polish & Testing
- [ ] Create Settings Screen
- [ ] Implement dark/light mode toggle
- [ ] Add loading states and error handling
- [ ] Test end-to-end recording → transcription → summary flow
- [ ] Optimize performance for large audio files
- [ ] Test on actual Android device via Expo Go

### Phase 6: Branding & Deployment
- [ ] Generate custom app logo
- [ ] Update app.config.ts with branding
- [ ] Create app icon variants for Android
- [ ] Prepare documentation and user guide
- [ ] Final testing and bug fixes

## Known Issues & Blockers
- None yet

## Completed Features
- [x] Project scaffold with React Native + Expo
- [x] Design document created
- [x] Architecture and tech stack finalized
- [x] Database schema created (recordings, transcripts, analyses)
- [x] Database helper functions implemented
- [x] Audio recording context and hook created
- [x] Recording screen UI implemented
- [x] Home screen with recording list created
- [x] AssemblyAI transcription service with speaker diarization
- [x] Anthropic Claude analysis service
- [x] API routes for recording upload and processing
- [x] Recording upload hook with base64 encoding
- [x] Recording status polling hook
- [x] Transcript screen with real-time transcription display
- [x] Analysis screen with summary, key points, action items, sentiment
- [x] Backend processing pipeline (async)
- [x] Multi-language detection and translation
- [x] API key validation tests

### Phase 5: Search & Discovery
- [x] Create search service with full-text search
- [x] Implement API endpoint for searching transcripts
- [x] Add search screen with keyword input
- [x] Display search results with context snippets
- [x] Highlight matching keywords in results
- [ ] Add search history and recent searches
- [x] Implement search filters (date range, speaker, sentiment)

### Phase 6: Recording Metadata & Tags
- [x] Add tags column to recordings table
- [x] Create recording metadata modal/screen
- [x] Implement tag input and management
- [x] Display tags in recording list
- [x] Filter recordings by tags

### Phase 7: Export Capabilities
- [x] Generate PDF from transcript
- [x] Add email sharing functionality
- [x] Implement clipboard copy for action items
- [x] Create export options menu
- [x] Add download transcript as text

### Phase 8: Custom Speaker Names
- [x] Create speaker mapping UI
- [x] Store custom speaker names
- [x] Update transcript display with custom names
- [x] Persist speaker names across sessions

### Phase 9: Offline Mode & Caching
- [x] Implement AsyncStorage caching for transcripts
- [x] Cache analysis results locally
- [x] Add offline indicator
- [x] Sync cached data when online
- [x] Handle offline transcript viewing


## Bug Fixes
- [x] Fixed Start Recording button not responding on Android (Pressable className issue)

- [x] Fixed: Recordings not appearing on home screen after stopping (added listRecordings API endpoint and useFetchRecordings hook)


### Phase 10: Background Recording
- [x] Configure audio session for background recording
- [x] Add foreground service on Android permissions
- [x] Keep screen awake during recording
- [x] Handle app lifecycle events
- [ ] Test long recording sessions

- [x] Fix screen wake lock to reliably keep screen on during recording
- [x] Add persistent recording indicator banner
- [x] Disable screen timeout during recording
- [x] Add haptic feedback for recording start/stop
- [x] Add Copy to Clipboard button for full transcript

