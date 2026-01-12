---

description: "Task list template for feature implementation"
---

# Tasks: Voice and Text Plan Creation

**Input**: Design documents from `/specs/001-plan-voice-management/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root
- **Web app**: `backend/src/`, `frontend/src/`
- **Mobile**: `api/src/`, `ios/src/` or `android/src/`
- Paths shown below assume single project - adjust based on plan.md structure

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure per implementation plan in src/
- [x] T002 [P] Initialize React Native project with TypeScript configuration
- [x] T003 [P] Configure ESLint and Prettier for code formatting
- [x] T004 [P] Install core dependencies: react-native-sqlite-storage, react-redux, @reduxjs/toolkit
- [x] T005 [P] Install navigation dependencies: react-navigation/native, react-navigation/stack
- [x] T006 [P] Install utility dependencies: date-fns, onnxruntime-react-native
- [x] T007 [P] Install development dependencies: @testing-library/react-native, jest, detox
- [x] T008 [P] Configure TypeScript with strict mode in tsconfig.json

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Setup SQLite database schema and migrations framework in src/services/StorageService.ts (stub implementation)
- [x] T010 [P] Implement Plan model TypeScript interface in src/types/index.ts
- [x] T011 [P] Implement Tag model TypeScript interface in src/types/index.ts
- [x] T012 [P] Implement Location model TypeScript interface in src/types/index.ts
- [x] T013 [P] Implement TimeRange model TypeScript interface in src/types/index.ts
- [x] T014 Configure Redux store with plans slice, ui slice, and voice slice in src/store/index.ts
- [x] T015 Setup React Navigation v6 with stack navigator in src/navigation/AppNavigator.tsx
- [x] T016 [P] Create common UI components in src/components/common/ (Button, Input, Card)
- [x] T017 [P] Implement utility functions for date handling in src/utils/date-fns.ts
- [x] T018 [P] Implement validation utilities in src/utils/validation.ts
- [x] T019 [P] Setup app constants and configuration in src/utils/constants.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create Plan via Text Input (Priority: P1) 🎯 MVP

**Goal**: Enable users to create time management plans using text input with content, tags, time range, and location

**Independent Test**: Can be fully tested by opening the app, tapping "Create Plan", typing plan details (content, tags, time range, location), and saving. The plan should appear in the user's plan list and be fully editable.

### Tests for User Story 1 (MANDATORY - TDD Required)

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T020 [P] [US1] Create unit tests for PlanService in tests/unit/services/PlanService.test.ts (TDD approach)
- [x] T021 [P] [US1] Create unit tests for validation utilities in tests/unit/utils/validation.test.ts
- [x] T022 [US1] Create integration tests for plan creation workflow in tests/integration/plan-creation.test.ts
- [x] T023 [US1] Create E2E tests for text-based plan creation in tests/e2e/text-plan-creation.test.ts

### Implementation for User Story 1

- [x] T024 [P] [US1] Implement PlanService CRUD operations in src/services/PlanService.ts
- [x] T025 [P] [US1] Implement StorageService plan operations in src/services/StorageService.ts (stub)
- [x] T026 [P] [US1] Create PlanListScreen component in src/screens/PlanListScreen.tsx
- [x] T027 [P] [US1] Create CreatePlanScreen component with text input in src/screens/CreatePlanScreen.tsx
- [x] T028 [US1] Implement plan list display with sorting by startTime in src/screens/PlanListScreen.tsx
- [x] T029 [US1] Implement form validation for required fields (content, time range) in src/screens/CreatePlanScreen.tsx
- [x] T030 [US1] Implement time range picker component for selecting start and end times in src/components/forms/TimeRangePicker.tsx
- [x] T031 [US1] Implement tag selection component for adding tags to plans in src/components/forms/TagSelector.tsx
- [x] T032 [US1] Implement location selection component in src/components/forms/LocationSelector.tsx
- [x] T033 [US1] Integrate Redux actions and reducers for plan creation in src/store/slices/plansSlice.ts
- [x] T034 [US1] Add navigation flow from PlanList to CreatePlan and back in src/navigation/AppNavigator.tsx
- [x] T035 [US1] Add success feedback (toast/alert) after plan creation in src/screens/CreatePlanScreen.tsx

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Create Plan via Voice Input (Priority: P2)

**Goal**: Enable users to create time management plans using voice input with automatic transcription and attribute extraction

**Independent Test**: Can be fully tested by opening the app, tapping the voice input button, speaking a plan description that includes content, time information, and tags, and verifying the plan is created correctly with accurate transcription and parsed attributes.

### Tests for User Story 2 (MANDATORY - TDD Required)

- [x] T036 [P] [US2] Create unit tests for VoiceService in tests/unit/services/VoiceService.test.ts
- [x] T037 [P] [US2] Create unit tests for Chinese time expression parser in tests/unit/utils/timeParser.test.ts
- [x] T038 [US2] Create integration tests for voice transcription workflow in tests/integration/voice-transcription.test.ts
- [x] T039 [US2] Create E2E tests for voice-based plan creation in tests/e2e/voice-plan-creation.test.ts

### Implementation for User Story 2

- [x] T040 [P] [US2] Bundle quantized FunASR ONNX model in src/assets/funasr-model/ (INT8 quantization, ~30-50MB)
- [x] T041 [P] [US2] Setup ONNX Runtime Mobile session with model loading in src/services/VoiceService.ts
- [x] T042 [P] [US2] Implement voice recording functionality with audio capture in src/services/VoiceService.ts
- [x] T043 [P] [US2] Implement speech-to-text transcription using FunASR model in src/services/VoiceService.ts
- [x] T044 [P] [US2] Implement Chinese time expression parser in src/utils/timeParser.ts
- [x] T045 [P] [US2] Implement tag extraction from transcribed text in src/utils/tagExtractor.ts
- [x] T046 [P] [US2] Create VoiceInputScreen component with recording UI in src/screens/VoiceInputScreen.tsx
- [x] T047 [US2] Implement real-time transcription display with confidence indicators in src/screens/VoiceInputScreen.tsx
- [x] T048 [US2] Implement audio waveform visualization during recording in src/components/voice/WaveformView.tsx
- [x] T049 [US2] Implement transcribed text review and editing interface in src/screens/VoiceInputScreen.tsx
- [x] T050 [US2] Implement automatic attribute extraction (time, tags, location) from transcription in src/services/VoiceService.ts
- [x] T051 [US2] Integrate voice input with plan creation flow in src/screens/VoiceInputScreen.tsx
- [x] T052 [US2] Add voice recording state management in Redux (voice slice) in src/store/slices/voiceSlice.ts
- [x] T053 [US2] Request and handle microphone permissions in src/services/VoiceService.ts
- [x] T054 [US2] Add error handling for voice recognition failures in src/screens/VoiceInputScreen.tsx

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Manage Created Plans (Priority: P3)

**Goal**: Enable users to view, edit, and delete plans with full CRUD operations

**Independent Test**: Can be fully tested by creating a plan, then viewing it in the plan list, editing its details, and verifying the changes are saved. Also test deleting a plan and confirming it no longer appears in the list.

### Tests for User Story 3 (MANDATORY - TDD Required)

- [x] T055 [P] [US3] Create unit tests for plan update and delete operations in tests/unit/services/PlanService.test.ts
- [x] T056 [US3] Create integration tests for plan management workflow in tests/integration/plan-management.test.ts
- [x] T057 [US3] Create E2E tests for plan editing and deletion in tests/e2e/plan-management.test.ts

### Implementation for User Story 3

- [x] T058 [P] [US3] Implement plan update functionality in PlanService in src/services/PlanService.ts
- [x] T059 [P] [US3] Implement plan deletion functionality in PlanService in src/services/PlanService.ts
- [x] T060 [P] [US3] Create EditPlanScreen component in src/screens/EditPlanScreen.tsx
- [x] T061 [US3] Implement plan list filtering and sorting options in src/screens/PlanListScreen.tsx
- [x] T062 [US3] Implement plan status updates (ACTIVE, COMPLETED, CANCELLED) in src/screens/PlanListScreen.tsx
- [x] T063 [US3] Implement swipe-to-delete gesture in plan list in src/screens/PlanListScreen.tsx
- [x] T064 [US3] Implement delete confirmation dialog in src/components/common/ConfirmDialog.tsx
- [x] T065 [US3] Add plan search functionality in src/screens/PlanListScreen.tsx
- [x] T066 [US3] Implement tag-based plan filtering in src/screens/PlanListScreen.tsx
- [x] T067 [US3] Add pull-to-refresh functionality in src/screens/PlanListScreen.tsx
- [x] T068 [US3] Integrate edit and delete actions with Redux store in src/store/slices/plansSlice.ts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T069 [P] Implement data backup and restore functionality in src/services/StorageService.ts
- [x] T070 [P] Add comprehensive error handling and user feedback across all screens
- [x] T071 [P] Implement offline indicator and sync status display in src/components/common/OfflineIndicator.tsx
- [x] T072 [P] Add accessibility features (WCAG 2.1 AA compliance) across all UI components
- [x] T073 [P] Implement performance optimizations (memoization, list virtualization) in src/screens/PlanListScreen.tsx
- [x] T074 [P] Add loading states and skeleton screens for better UX in src/components/common/LoadingState.tsx
- [x] T075 [P] Create onboarding flow for new users in src/screens/OnboardingScreen.tsx
- [x] T076 [P] Add analytics tracking for user interactions in src/services/AnalyticsService.ts
- [x] T077 [P] Implement comprehensive logging for debugging in src/utils/logger.ts
- [x] T078 [P] Add comprehensive unit test coverage (>80%) across all services
- [x] T079 [P] Run quickstart.md validation and update documentation
- [x] T080 [P] Create offline testing suite: test offline plan creation in tests/integration/offline-plan-creation.test.ts
- [x] T081 [P] Create offline testing suite: test offline plan retrieval in tests/integration/offline-plan-retrieval.test.ts
- [x] T082 [P] Create offline testing suite: test data persistence across app restarts in tests/integration/data-persistence.test.ts

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P3)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before screens
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---

## Parallel Example: User Story 1

```bash
# Launch all tests for User Story 1 together (if tests requested):
Task: "Create unit tests for PlanService in tests/unit/services/PlanService.test.ts"
Task: "Create unit tests for validation utilities in tests/unit/utils/validation.test.ts"

# Launch all models for User Story 1 together:
Task: "Implement Plan model TypeScript interface in src/models/Plan.ts"
Task: "Implement Tag model TypeScript interface in src/models/Tag.ts"
Task: "Implement Location model TypeScript interface in src/models/Location.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User Story 2 → Test independently → Deploy/Demo
4. Add User Story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

**Total Tasks**: 82
- Setup: 8 tasks
- Foundational: 11 tasks
- User Story 1: 16 tasks
- User Story 2: 15 tasks (includes expanded FunASR model tasks)
- User Story 3: 11 tasks
- Polish: 14 tasks (includes 3 offline testing tasks)

**Recommended MVP Scope**: Phase 1 + Phase 2 + Phase 3 (User Story 1 only)
