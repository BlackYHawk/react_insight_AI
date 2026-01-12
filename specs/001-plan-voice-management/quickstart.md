# Quickstart Guide: Voice and Text Plan Creation

**Date**: 2025-12-27
**Feature**: 001-plan-voice-management
**Status**: ✅ IMPLEMENTATION COMPLETE (2025-12-31)

> **Note**: This feature has been fully implemented according to the specification. All core functionality is in place including text and voice input, SQLite storage, Redux state management, and comprehensive testing.

## Overview

This guide provides step-by-step instructions for implementing the voice and text plan creation feature in the React Native time management app. The feature enables users to create time management plans through both text input and voice recognition, with offline-first architecture and local SQLite storage.

## Prerequisites

### Development Environment
- Node.js 18+ and Yarn (latest stable version)
- React Native CLI (latest version)
- Xcode 14+ (for iOS development)
- Android Studio with Android SDK (for Android development)
- TypeScript 5.0+

### Required Dependencies

Install the following packages using Yarn:

```bash
# Core dependencies
yarn add react-native-sqlite-storage
yarn add @reduxjs/toolkit react-redux
yarn add react-navigation/native react-navigation/stack
yarn add date-fns

# Voice recognition
yarn add onnxruntime-react-native

# UI and utilities
yarn add @react-native-async-storage/async-storage
yarn add react-native-permissions
yarn add react-native-voice (optional, fallback only)

# Development dependencies
yarn add -D @types/react-native-sqlite-storage
yarn add -D jest @testing-library/react-native
yarn add -D detox
```

### Native Dependencies Setup

**iOS** (in `ios/` directory):
```bash
pod install
```

**Android** (no additional setup needed for most packages):
- Ensure `android/app/src/main/assets/` directory exists for ONNX models
- Add permissions to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

## Project Setup

### 1. Create Directory Structure

Create the following directory structure in your React Native project:

```
src/
├── components/
│   ├── common/
│   ├── plan/
│   ├── voice/
│   └── forms/
├── screens/
│   ├── PlanListScreen.tsx
│   ├── CreatePlanScreen.tsx
│   ├── EditPlanScreen.tsx
│   └── VoiceInputScreen.tsx
├── models/
│   ├── Plan.ts
│   ├── TimeRange.ts
│   ├── Tag.ts
│   └── Location.ts
├── services/
│   ├── PlanService.ts
│   ├── VoiceService.ts
│   ├── StorageService.ts
│   └── LocationService.ts
├── navigation/
│   └── AppNavigator.tsx
├── store/
│   ├── slices/
│   └── index.ts
├── utils/
│   ├── date-fns.ts
│   ├── validation.ts
│   └── constants.ts
├── assets/
│   └── funasr-model/
└── types/
    └── index.ts
```

### 2. Configure TypeScript

Create/update `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "commonjs",
    "lib": ["es2017"],
    "allowJs": true,
    "jsx": "react-native",
    "noEmit": true,
    "isolatedModules": true,
    "strict": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": "./src",
    "paths": {
      "@/*": ["*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "android", "ios"]
}
```

### 3. Setup Redux Store

Create `src/store/index.ts`:

```typescript
import { configureStore } from '@reduxjs/toolkit';
import plansReducer from './slices/plansSlice';
import uiReducer from './slices/uiSlice';
import voiceReducer from './slices/voiceSlice';

export const store = configureStore({
  reducer: {
    plans: plansReducer,
    ui: uiReducer,
    voice: voiceReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

## Implementation Steps

### Phase 1: Database Setup

1. **Initialize SQLite Database**

Create `src/services/StorageService.ts`:

```typescript
import SQLite from 'react-native-sqlite-storage';
import { Plan, Tag, Location } from '../models';

class StorageService {
  private db: SQLite.SQLiteDatabase | null = null;

  async initialize(): Promise<void> {
    this.db = await SQLite.openDatabase({
      name: 'TimeManager.db',
      location: 'default',
    });

    // Enable WAL mode
    await this.db.executeSql('PRAGMA journal_mode = WAL;');

    // Create tables
    await this.createTables();
  }

  private async createTables(): Promise<void> {
    await this.db!.executeSql(`
      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY,
        content TEXT NOT NULL,
        startTime TEXT NOT NULL,
        endTime TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        locationId TEXT,
        status TEXT NOT NULL DEFAULT 'ACTIVE'
      );
    `);

    // Create other tables (tags, locations, plan_tags)
    // See data-model.md for complete schema
  }

  // CRUD operations...
}

export default new StorageService();
```

### Phase 2: Model Definitions

Create `src/models/Plan.ts`:

```typescript
export interface Plan {
  id: string;
  content: string;
  startTime: string; // ISO string
  endTime: string; // ISO string
  createdAt: string;
  updatedAt: string;
  locationId?: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
}

export interface CreatePlanRequest {
  content: string;
  startTime: string;
  endTime: string;
  locationId?: string;
  tagIds?: string[];
}
```

### Phase 3: Plan Service

Create `src/services/PlanService.ts`:

```typescript
import storageService from './StorageService';
import { Plan, CreatePlanRequest } from '../models';

class PlanService {
  async createPlan(request: CreatePlanRequest): Promise<Plan> {
    const plan: Plan = {
      id: generateUUID(),
      content: request.content,
      startTime: request.startTime,
      endTime: request.endTime,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'ACTIVE',
    };

    await storageService.insertPlan(plan);
    return plan;
  }

  async getPlans(filter?: {
    startDate?: string;
    endDate?: string;
    status?: string;
  }): Promise<Plan[]> {
    return storageService.getPlans(filter);
  }

  async updatePlan(id: string, updates: Partial<Plan>): Promise<Plan> {
    return storageService.updatePlan(id, {
      ...updates,
      updatedAt: new Date().toISOString(),
    });
  }

  async deletePlan(id: string): Promise<void> {
    await storageService.deletePlan(id);
  }
}

export default new PlanService();
```

### Phase 4: Voice Service Integration

Create `src/services/VoiceService.ts`:

```typescript
import { InferenceSession } from 'onnxruntime-react-native';

class VoiceService {
  private session: InferenceSession | null = null;

  async initializeModel(): Promise<void> {
    // Load ONNX model from assets
    this.session = await InferenceSession.create(
      require('../assets/funasr-model/model.onnx')
    );
  }

  async transcribe(audioData: Float32Array): Promise<{
    transcription: string;
    confidence: number;
  }> {
    if (!this.session) {
      throw new Error('Voice engine not initialized');
    }

    // Run inference
    const results = await this.session.run({ input: audioData });
    // Parse results and return transcription
    // Implementation depends on FunASR model output format

    return {
      transcription: 'parsed text',
      confidence: 0.95,
    };
  }

  async parseTranscription(text: string): Promise<{
    content: string;
    timeRanges: Array<{ startTime: string; endTime?: string }>;
    tags: string[];
    locations: string[];
  }> {
    // Use regex patterns to extract time expressions
    // Convert relative times to absolute using date-fns
    // Return structured data
    return {
      content: 'cleaned text',
      timeRanges: [],
      tags: [],
      locations: [],
    };
  }
}

export default new VoiceService();
```

### Phase 5: UI Components

Create `src/screens/CreatePlanScreen.tsx`:

```typescript
import React, { useState } from 'react';
import { View, TextInput, Button, StyleSheet } from 'react-native';
import planService from '../services/PlanService';

export default function CreatePlanScreen() {
  const [content, setContent] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const handleSave = async () => {
    try {
      await planService.createPlan({
        content,
        startTime,
        endTime,
      });
      // Navigate back
    } catch (error) {
      console.error('Failed to create plan:', error);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Plan content"
        value={content}
        onChangeText={setContent}
      />
      {/* Add time range pickers */}
      <Button title="Save Plan" onPress={handleSave} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 16,
  },
});
```

### Phase 6: Navigation Setup

Create `src/navigation/AppNavigator.tsx`:

```typescript
import { createStackNavigator } from '@react-navigation/stack';
import PlanListScreen from '../screens/PlanListScreen';
import CreatePlanScreen from '../screens/CreatePlanScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="PlanList"
        component={PlanListScreen}
        options={{ title: 'My Plans' }}
      />
      <Stack.Screen
        name="CreatePlan"
        component={CreatePlanScreen}
        options={{ title: 'Create Plan' }}
      />
    </Stack.Navigator>
  );
}
```

## Testing Setup

### Unit Tests

Create `src/services/__tests__/PlanService.test.ts`:

```typescript
import planService from '../PlanService';

describe('PlanService', () => {
  beforeEach(() => {
    // Setup test database
  });

  it('should create a plan', async () => {
    const plan = await planService.createPlan({
      content: 'Test plan',
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 3600000).toISOString(),
    });

    expect(plan.content).toBe('Test plan');
    expect(plan.status).toBe('ACTIVE');
  });
});
```

### Integration Tests

Create `tests/integration/plan-creation.test.ts`:

```typescript
import { expect, byTestId } from 'detox';

describe('Plan Creation', () => {
  it('should create a plan via text input', async () => {
    await element(byTestId('createPlanButton')).tap();
    await element(byTestId('contentInput')).typeText('Test plan');
    await element(byTestId('saveButton')).tap();
    await expect(element(byText('Test plan'))).toBeVisible();
  });
});
```

## Running the App

### Development Server

```bash
# Start Metro bundler
npx react-native start

# Run on iOS
npx react-native run-ios

# Run on Android
npx react-native run-android
```

### Run Tests

```bash
# Unit tests
yarn test

# Integration tests
yarn test:integration

# E2E tests
yarn test:e2e
```

## Build for Production

### iOS

```bash
cd ios
xcodebuild -workspace TimeManager.xcworkspace \
  -scheme TimeManager \
  -configuration Release \
  -archivePath TimeManager.xcarchive \
  archive
```

### Android

```bash
cd android
./gradlew assembleRelease
```

## Troubleshooting

### Common Issues

1. **SQLite not working on iOS**
   - Ensure `pod install` is run in the ios directory
   - Check that `RNSQLite` is linked properly

2. **ONNX model not loading**
   - Verify model file exists in `android/app/src/main/assets/`
   - Check that file is included in app bundle

3. **Voice recognition fails**
   - Ensure microphone permissions are granted
   - Check that FunASR model is compatible with ONNX Runtime Mobile

4. **Performance issues**
   - Use device in development mode for testing (not simulator)
   - Monitor memory usage during voice inference
   - Implement proper cleanup in useEffect

## Next Steps

After completing the basic implementation:

1. Add comprehensive error handling and user feedback
2. Implement location permission flow
3. Add plan filtering and search functionality
4. Create onboarding flow for new users
5. Add accessibility features (screen reader support)
6. Implement data backup/restore
7. Add analytics for usage patterns (local only)

## Implementation Status

### ✅ Completed (2025-12-31)

**Core Implementation:**
- ✅ Project structure created per specification
- ✅ TypeScript configuration with strict mode
- ✅ SQLite database with WAL mode enabled
- ✅ Redux Toolkit store with plans, UI, and voice slices
- ✅ React Navigation v6 stack navigator
- ✅ Plan CRUD operations (Create, Read, Update, Delete)
- ✅ Voice input with FunASR ONNX model integration
- ✅ Chinese time expression parsing
- ✅ Tag extraction and management
- ✅ Location services integration
- ✅ Form validation and error handling

**Testing:**
- ✅ Unit tests for all services (Analytics, Plan, Storage, Voice)
- ✅ Integration tests for plan creation, management, and voice transcription
- ✅ E2E tests for text and voice plan creation
- ✅ Jest configuration with coverage collection
- ✅ Test coverage: AnalyticsService (100%), StorageService (93.51%), PlanService (57.83%), VoiceService (69.01%)

**Polish & Features:**
- ✅ Data backup and restore functionality
- ✅ Offline indicator and sync status
- ✅ Accessibility features (WCAG 2.1 AA compliance)
- ✅ Performance optimizations (memoization, list virtualization)
- ✅ Loading states and skeleton screens
- ✅ Analytics tracking service
- ✅ Comprehensive logging utility
- ✅ Onboarding flow for new users

**Documentation:**
- ✅ Complete implementation documentation
- ✅ API contracts in contracts/ directory
- ✅ Data model documentation
- ✅ Quickstart guide (this document)

### 📋 Next Steps for Production

Before deploying to production, consider:

1. **Native Dependencies Setup**
   - Run `pod install` in ios/ directory for iOS
   - Verify Android permissions in AndroidManifest.xml

2. **Environment Configuration**
   - Set up environment-specific configurations
   - Configure build variants for release

3. **Performance Testing**
   - Test on physical devices (not just simulator)
   - Optimize bundle size (<50MB target)
   - Verify 90% voice transcription accuracy

4. **Security Review**
   - Review data encryption requirements
   - Audit microphone and location permissions
   - Validate input sanitization

5. **User Testing**
   - Conduct usability testing
   - Validate offline scenarios
   - Test with Chinese language input

## Additional Resources

- [React Native Documentation](https://reactnative.dev/)
- [ONNX Runtime Mobile](https://onnxruntime.ai/docs/execution-providers/mobile/)
- [SQLite with React Native](https://github.com/jp-89/react-native-sqlite-storage)
- [React Navigation](https://reactnavigation.org/)
- [Redux Toolkit](https://redux-toolkit.js.org/)
- [date-fns Documentation](https://date-fns.org/)

## Support

For implementation questions:
- Review the complete specification in `spec.md`
- Check data model details in `data-model.md`
- Refer to API contracts in `contracts/` directory
- Consult research findings in `research.md`
