# Research Phase: Voice and Text Plan Creation

**Date**: 2025-12-27
**Feature**: 001-plan-voice-management

## Overview

This document captures research findings for implementing voice and text plan creation in a React Native time management app with offline-first architecture and Chinese speech recognition.

## Research Topics

### 1. ONNX Runtime Mobile + FunASR Integration

**Decision**: Use ONNX Runtime Mobile with pre-quantized FunASR models

**Rationale**:
- ONNX Runtime Mobile provides efficient inference on mobile devices
- Supports both iOS and Android with native acceleration
- FunASR offers state-of-the-art Chinese speech recognition
- Pre-quantized models reduce bundle size and improve inference speed

**Key Findings**:
- ONNX Runtime Mobile can be integrated via npm package: `onnxruntime-react-native`
- Model files (.onnx) should be placed in `android/app/src/main/assets/` and `ios/YourApp/`
- For optimal performance, use quantized INT8 models (50-80% size reduction)
- Model initialization should happen once at app startup
- Inference should run on a separate thread to avoid blocking UI

**Alternatives Considered**:
- React Native Voice plugin: Limited accuracy for Chinese, requires internet
- Web Speech API: Not available offline, poor Chinese support
- Custom TensorFlow Lite: More complex setup, larger models

**Implementation Notes**:
- Bundle model files in app assets to avoid download
- Use worker threads for inference to maintain 60fps UI
- Implement fallback to text input if voice recognition fails

### 2. Offline-First Architecture Patterns

**Decision**: Local-first with optimistic updates, no cloud sync

**Rationale**:
- Time management is personal data, privacy-focused
- Offline capability essential for mobile productivity
- Simpler architecture without sync conflicts
- Lower infrastructure costs

**Key Findings**:
- SQLite provides robust local storage with ACID compliance
- Use repository pattern for data access abstraction-driven state updates (Red
- Implement eventux/Zustand)
- Store timestamps in UTC, display in local timezone

**Best Practices**:
- Wrap all database operations in transactions
- Use write-ahead logging (WAL) mode for better concurrency
- Implement connection pooling for SQLite
- Cache frequently accessed data in memory
- Use batch operations for bulk inserts/updates

**Data Synchronization**:
- No sync needed (single-device, personal use)
- All data stored locally on device
- Backup/restore via device-level backup APIs

### 3. SQLite with React Native

**Decision**: Use `react-native-sqlite-storage` with TypeScript

**Rationale**:
- Mature library with TypeScript support
- Better performance than AsyncStorage for structured data
- Supports complex queries and relationships
- Widely used in production apps

**Key Findings**:
- Install: `npm install react-native-sqlite-storage @types/react-native-sqlite-storage`
- Configure native dependencies with react-native link or autolinking
- Use schema versioning for database migrations
- Wrap all queries in promises/async-await
- Implement connection management (single connection recommended)

**Database Schema**:
- Plans table: id, content, start_time, end_time, created_at, updated_at
- Tags table: id, name, color, created_at
- PlanTags junction table: plan_id, tag_id
- Locations table: id, name, latitude, longitude, address

**Performance Optimizations**:
- Add indexes on frequently queried columns (start_time, created_at)
- Use prepared statements for repeated queries
- Implement pagination for large datasets
- Use LIMIT and OFFSET for list views

### 4. Voice Recognition UI/UX Patterns

**Decision**: Visual feedback with real-time transcription display

**Rationale**:
- Users need confidence that speech is being captured
- Chinese language requires character-by-character feedback
- Ability to review and edit before saving is critical

**Key Findings**:
- Show microphone icon with animated recording indicator
- Display live transcription with confidence indicators
- Use waveform visualization for recording feedback
- Implement tap-to-stop gesture
- Show clear error states (no mic permission, low confidence)

**Interaction Patterns**:
- Long-press or tap-and-hold to start recording
- Visual timer showing recording duration
- Clear recording state indicators (recording/stopped/processing)
- One-tap replay of recorded audio before saving

**Accessibility**:
- WCAG 2.1 AA compliance for screen readers
- High contrast mode support
- Large touch targets (44px minimum)
- Voice feedback for recording states

### 5. Chinese Time Expression Parsing

**Decision**: Rule-based parser with date-fns for natural language time

**Rationale**:
- Chinese time expressions have specific patterns
- Combining NLP with rule-based parsing improves accuracy
- date-fns provides robust date manipulation

**Key Findings**:
- Common patterns: "明天上午" (tomorrow morning), "下周三" (next Wednesday), "下午3点" (3 PM)
- Use regex patterns to extract time expressions
- Map relative references to absolute timestamps
- Handle date range expressions ("下周一到周三")

**Parsing Strategy**:
1. Extract all time-related tokens from transcription
2. Apply regex patterns for common Chinese time expressions
3. Use date-fns to convert to absolute timestamps
4. Validate parsed times (no past dates, logical ranges)
5. Allow user correction if parsing fails

**Edge Cases**:
- Ambiguous references ("下午" without date) → prompt for clarification
- Invalid dates (Feb 30) → validate and correct
- Time ranges that overlap → detect and warn user

## Technical Architecture Decisions

### State Management
- **Decision**: Redux Toolkit for predictable state updates
- **Rationale**: More predictable than Zustand for complex state, better dev tools
- **Store Structure**:
  - plans slice: current plans, selected plan, loading states
  - ui slice: current screen, modals, navigation state
  - voice slice: recording state, transcription, confidence scores

### Navigation
- **Decision**: React Navigation v6 with TypeScript
- **Rationale**: Industry standard, excellent TypeScript support
- **Stack Structure**:
  - PlanListScreen (home)
  - CreatePlanScreen (modal)
  - EditPlanScreen (modal)
  - VoiceInputScreen (fullscreen modal)

### Testing Strategy
- **Unit Tests**: Jest + React Native Testing Library (80% coverage target)
- **Integration Tests**: Test database operations, voice service integration
- **E2E Tests**: Detox for complete user workflows
- **Voice Testing**: Mock FunASR for deterministic tests

## Performance Targets

### Voice Recognition
- **Startup Time**: <2 seconds to initialize model
- **Inference Time**: <500ms for 5-second audio clips
- **Accuracy**: >90% for clear Chinese speech
- **Memory Usage**: <100MB peak during inference

### UI Performance
- **Screen Transitions**: <300ms
- **List Scrolling**: 60fps (16ms frame time)
- **Plan Creation**: <1 second from save to display
- **Search/Filter**: <200ms for 500 plans

### Storage
- **Database Queries**: <50ms for single plan operations
- **Bulk Operations**: <500ms for 100 plan inserts
- **Storage Size**: <10MB for 500 plans with tags and locations

## Security & Privacy

- All data stored locally on device (no cloud transmission)
- Voice recordings processed in-memory only (not persisted)
- Optional device-level encryption for database
- Clear data export/import for user control
- No analytics or tracking of user behavior

## Deployment Considerations

### Bundle Size
- **Target**: <50MB total app size
- **FunASR Model**: ~30-50MB (quantized)
- **App Code**: ~5-10MB
- **Dependencies**: ~10-15MB

### Platform Support
- **iOS**: 15.0+ (latest React Native supports iOS 11+, but we use newer features)
- **Android**: API level 26+ (Android 8.0)
- **Architecture**: arm64-v8a, armeabi-v7a, x86_64

## Risk Mitigation

### Technical Risks
1. **FunASR Model Size**: Use quantization, allow model download option
2. **Performance on Low-End Devices**: Implement device capability detection
3. **Voice Recognition Accuracy**: Provide manual editing interface
4. **Database Corruption**: Implement WAL mode, regular checkpoints

### User Experience Risks
1. **Privacy Concerns**: Clear communication about local-only storage
2. **Learning Curve**: Onboarding flow for voice features
3. **Accessibility**: Comprehensive screen reader testing

## Conclusion

The research supports a local-first architecture with ONNX Runtime Mobile + FunASR for Chinese speech recognition. The chosen technologies align with the React Native constitution principles while meeting the offline-first requirement. The performance targets are achievable with proper optimization and the architecture scales well for personal productivity use cases.
