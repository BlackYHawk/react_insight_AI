import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TranscriptionResult } from '../../services/VoiceService';

export interface VoiceState {
  isInitialized: boolean;
  isRecording: boolean;
  isTranscribing: boolean;
  transcription: string;
  transcriptionResult: TranscriptionResult | null;
  confidence: number;
  extractedTime: {
    startTime?: string;
    endTime?: string;
  };
  extractedTags: string[];
  error: string | null;
  recordingDuration: number;
  audioLevel: number; // For waveform visualization
}

const initialState: VoiceState = {
  isInitialized: false,
  isRecording: false,
  isTranscribing: false,
  transcription: '',
  transcriptionResult: null,
  confidence: 0,
  extractedTime: {},
  extractedTags: [],
  error: null,
  recordingDuration: 0,
  audioLevel: 0,
};

const voiceSlice = createSlice({
  name: 'voice',
  initialState,
  reducers: {
    // Initialization
    setInitialized: (state, action: PayloadAction<boolean>) => {
      state.isInitialized = action.payload;
      if (action.payload) {
        state.error = null;
      }
    },

    // Recording state
    startRecording: (state) => {
      state.isRecording = true;
      state.isTranscribing = false;
      state.transcription = '';
      state.transcriptionResult = null;
      state.confidence = 0;
      state.extractedTime = {};
      state.extractedTags = [];
      state.error = null;
      state.recordingDuration = 0;
      state.audioLevel = 0;
    },

    stopRecording: (state) => {
      state.isRecording = false;
    },

    // Transcription
    setTranscribing: (state, action: PayloadAction<boolean>) => {
      state.isTranscribing = action.payload;
    },

    setTranscription: (state, action: PayloadAction<string>) => {
      state.transcription = action.payload;
    },

    setTranscriptionResult: (state, action: PayloadAction<TranscriptionResult | null>) => {
      state.transcriptionResult = action.payload;
      if (action.payload) {
        state.confidence = action.payload.confidence;
      }
    },

    setConfidence: (state, action: PayloadAction<number>) => {
      state.confidence = action.payload;
    },

    // Extracted data
    setExtractedTime: (state, action: PayloadAction<{ startTime?: string; endTime?: string }>) => {
      state.extractedTime = action.payload;
    },

    setExtractedTags: (state, action: PayloadAction<string[]>) => {
      state.extractedTags = action.payload;
    },

    // Error handling
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      if (action.payload) {
        state.isRecording = false;
        state.isTranscribing = false;
      }
    },

    clearError: (state) => {
      state.error = null;
    },

    // Recording metrics
    setRecordingDuration: (state, action: PayloadAction<number>) => {
      state.recordingDuration = action.payload;
    },

    setAudioLevel: (state, action: PayloadAction<number>) => {
      state.audioLevel = action.payload;
    },

    // Reset state
    resetVoiceState: (state) => {
      state.isRecording = false;
      state.isTranscribing = false;
      state.transcription = '';
      state.transcriptionResult = null;
      state.confidence = 0;
      state.extractedTime = {};
      state.extractedTags = [];
      state.error = null;
      state.recordingDuration = 0;
      state.audioLevel = 0;
    },
  },
});

export const {
  setInitialized,
  startRecording,
  stopRecording,
  setTranscribing,
  setTranscription,
  setTranscriptionResult,
  setConfidence,
  setExtractedTime,
  setExtractedTags,
  setError,
  clearError,
  setRecordingDuration,
  setAudioLevel,
  resetVoiceState,
} = voiceSlice.actions;

export default voiceSlice.reducer;

// Selectors
export const selectVoiceState = (state: { voice: VoiceState }) => state.voice;

export const selectIsInitialized = (state: { voice: VoiceState }) => state.voice.isInitialized;

export const selectIsRecording = (state: { voice: VoiceState }) => state.voice.isRecording;

export const selectIsTranscribing = (state: { voice: VoiceState }) => state.voice.isTranscribing;

export const selectTranscription = (state: { voice: VoiceState }) => state.voice.transcription;

export const selectTranscriptionResult = (state: { voice: VoiceState }) => state.voice.transcriptionResult;

export const selectConfidence = (state: { voice: VoiceState }) => state.voice.confidence;

export const selectExtractedTime = (state: { voice: VoiceState }) => state.voice.extractedTime;

export const selectExtractedTags = (state: { voice: VoiceState }) => state.voice.extractedTags;

export const selectVoiceError = (state: { voice: VoiceState }) => state.voice.error;

export const selectRecordingDuration = (state: { voice: VoiceState }) => state.voice.recordingDuration;

export const selectAudioLevel = (state: { voice: VoiceState }) => state.voice.audioLevel;

// Compound selectors
export const selectVoiceStatus = (state: { voice: VoiceState }) => ({
  isInitialized: state.voice.isInitialized,
  isRecording: state.voice.isRecording,
  isTranscribing: state.voice.isTranscribing,
  hasError: !!state.voice.error,
});

export const selectTranscriptionData = (state: { voice: VoiceState }) => ({
  transcription: state.voice.transcription,
  confidence: state.voice.confidence,
  extractedTime: state.voice.extractedTime,
  extractedTags: state.voice.extractedTags,
});
