# AI Meeting Assistant - Project TODO

## Core Features

### Phase 1: Audio Recording & Setup
- [x] Set up audio recording with `expo-audio`
- [x] Create Recording Screen UI with waveform visualization
- [x] Implement record/pause/stop/cancel functionality
- [x] Add haptic feedback for recording controls
- [x] Request microphone permissions on Android

### Phase 2: Transcription & Speaker Diarization
- [ ] Integrate AssemblyAI API
- [ ] Implement audio upload to AssemblyAI
- [ ] Handle speaker diarization (`speaker_labels=true`)
- [ ] Implement language detection
- [ ] Create Transcript Detail Screen with speaker-colored text
- [ ] Add timestamp display for each speaker turn

### Phase 3: Translation & AI Analysis
- [ ] Integrate OpenAI GPT-4o API
- [ ] Implement automatic translation to English
- [ ] Generate summary from transcript
- [ ] Extract key points
- [ ] Extract action items with speaker attribution
- [ ] Analyze sentiment and tone
- [ ] Create Summary & Analysis Screen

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
- [x] Placeholder transcript and analysis screens created
