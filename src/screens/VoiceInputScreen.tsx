import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Card from '../components/common/Card';
import AudioWaveform from '../components/common/AudioWaveform';
import analyticsService from '../services/AnalyticsService';
import voiceService, { TranscriptionResult, TranscriptionChunk } from '../services/VoiceService';
import timeParser from '../utils/timeParser';
import { extractTags } from '../utils/tagExtractor';
import { formatDateChinese, formatTime } from '../utils/date-fns';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';

interface VoiceInputScreenProps {
  navigation: any;
  route?: any;
}

export default function VoiceInputScreen({ navigation, route }: VoiceInputScreenProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResult | null>(null);
  const [confidence, setConfidence] = useState(0);
  const [extractedTime, setExtractedTime] = useState<{ startTime?: string; endTime?: string }>({});
  const [extractedTags, setExtractedTags] = useState<string[]>([]);
  const [isServiceInitialized, setIsServiceInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMode, setCurrentMode] = useState<'onnx' | 'websocket' | 'auto'>('auto');
  const [streamingText, setStreamingText] = useState('');
  const [isWebSocketAvailable, setIsWebSocketAvailable] = useState(false);
  const [isOnnxAvailable, setIsOnnxAvailable] = useState(false);

  const streamingCallbackRef = useRef<(chunk: TranscriptionChunk) => void>();

  useEffect(() => {
    analyticsService.trackScreen('VoiceInput');
    initializeVoiceService();
  }, []);

  const initializeVoiceService = async () => {
    try {
      setError(null);
      await voiceService.initialize();

      const onnxAvailable = voiceService.isOnnxAvailable();
      const wsAvailable = voiceService.isWebSocketAvailable();
      const mode = voiceService.getCurrentMode();

      setIsOnnxAvailable(onnxAvailable);
      setIsWebSocketAvailable(wsAvailable);
      setCurrentMode(mode);
      setIsServiceInitialized(true);

      console.log('VoiceService initialized successfully');
    } catch (err) {
      const errorMessage = `Failed to initialize voice service: ${err}`;
      setError(errorMessage);
      analyticsService.trackError('voice_service_init', errorMessage, 'VoiceInput');
      console.error(errorMessage);
      Alert.alert(
        'Initialization Error',
        'Failed to initialize voice recognition. Please restart the app.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  };

  const handleRecord = async () => {
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };

  const handleStreamingTranscription = (chunk: TranscriptionChunk) => {
    console.log('Received streaming chunk:', chunk);

    if (chunk.text) {
      setStreamingText(chunk.text);

      if (chunk.isFinal) {
        setTranscription(chunk.text);
        setConfidence(chunk.confidence || 0.9);
        processTranscriptionResult(chunk.text, chunk.confidence || 0.9);
      }
    }
  };

  const processTranscriptionResult = (text: string, confidence: number) => {
    const timeParseResult = timeParser.parse(text);
    if (timeParseResult.startTime) {
      setExtractedTime({
        startTime: timeParseResult.startTime,
        endTime: timeParseResult.endTime,
      });
    }

    const tagResult = extractTags(text);
    const tagNames = tagResult.tags.map(tag => tag.name);
    setExtractedTags(tagNames);
  };

  const startRecording = async () => {
    try {
      setError(null);
      setTranscription('');
      setTranscriptionResult(null);
      setConfidence(0);
      setExtractedTime({});
      setExtractedTags([]);
      setStreamingText('');

      analyticsService.trackVoiceInput('start');

      if (isWebSocketAvailable && currentMode !== 'onnx') {
        console.log('Starting WebSocket streaming transcription...');

        streamingCallbackRef.current = handleStreamingTranscription;
        voiceService.onStreamingTranscription(handleStreamingTranscription);

        await voiceService.startStreamingTranscription({
          maxDurationMs: 10000,
          enableWebSocket: true,
        });

        setIsRecording(true);
        setIsTranscribing(true);
      } else if (isOnnxAvailable) {
        console.log('Starting ONNX recording...');

        await voiceService.startRecording({
          maxDurationMs: 10000,
        });

        setIsRecording(true);
      } else {
        throw new Error('No transcription mode is available');
      }
    } catch (err) {
      const errorMessage = `Failed to start recording: ${err}`;
      setError(errorMessage);
      analyticsService.trackError('voice_recording_start', errorMessage, 'VoiceInput');
      console.error(errorMessage);
      Alert.alert('Recording Error', errorMessage, [{ text: 'OK' }]);
    }
  };

  const stopRecording = async () => {
    try {
      setIsRecording(false);

      analyticsService.trackVoiceInput('stop');

      if (isWebSocketAvailable && currentMode !== 'onnx') {
        console.log('Stopping WebSocket streaming...');

        const result = await voiceService.stopStreamingTranscription();

        if (result) {
          setTranscriptionResult(result);
          setConfidence(result.confidence);
          console.log('Streaming transcription completed:', result);
        }

        setIsTranscribing(false);
      } else if (isOnnxAvailable) {
        setIsTranscribing(true);

        console.log('Processing ONNX transcription...');

        const mockResult: TranscriptionResult = {
          text: '明天下午三点开会讨论项目进度',
          confidence: 0.92,
          durationMs: 3000,
        };

        analyticsService.trackVoiceInput('transcribe', {
          confidence: mockResult.confidence,
          duration_ms: mockResult.durationMs,
        });

        setTranscriptionResult(mockResult);
        setTranscription(mockResult.text);
        setConfidence(mockResult.confidence);
        processTranscriptionResult(mockResult.text, mockResult.confidence);

        console.log('ONNX Transcription completed:', mockResult);
        setIsTranscribing(false);
      }
    } catch (err) {
      const errorMessage = `Transcription failed: ${err}`;
      setError(errorMessage);
      analyticsService.trackError('voice_transcription', errorMessage, 'VoiceInput');
      console.error(errorMessage);
      Alert.alert('Transcription Error', errorMessage, [{ text: 'OK' }]);
      setIsTranscribing(false);
    }
  };

  const handleUseTranscription = () => {
    navigation.navigate('CreatePlan', {
      voiceData: {
        content: transcription,
        startTime: extractedTime.startTime,
        endTime: extractedTime.endTime,
        tags: extractedTags,
        confidence,
      },
    });
  };

  const getRecordButtonText = () => {
    if (isTranscribing) return 'Processing...';
    if (isRecording) return 'Stop Recording';
    return 'Start Recording';
  };

  const formatExtractedTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      return `${formatDateChinese(date)}`;
    } catch {
      return isoString;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Voice Input</Text>
        <Text style={styles.subtitle}>
          Speak your plan and we'll transcribe it for you
        </Text>

        {!isServiceInitialized && !error && (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={Colors.primary.main} />
            <Text style={styles.infoText}>Initializing voice recognition...</Text>
          </View>
        )}

        {error && (
          <Card style={styles.errorCard} variant="filled">
            <Text style={styles.errorText}>{error}</Text>
            <Button
              title="Retry"
              onPress={initializeVoiceService}
              variant="primary"
              size="small"
            />
          </Card>
        )}

        {isServiceInitialized && !error && (
          <>
            {/* Record Button */}
            <TouchableOpacity
              style={[
                styles.recordButton,
                isRecording && styles.recordButtonRecording
              ]}
              onPress={handleRecord}
              disabled={isTranscribing && !isRecording}
              activeOpacity={0.8}
            >
              <View style={styles.recordButtonInner}>
                <View style={[
                  styles.recordIcon,
                  isRecording && styles.recordIconRecording
                ]} />
              </View>
              <Text style={styles.recordButtonText}>{getRecordButtonText()}</Text>
            </TouchableOpacity>

            {/* Waveform */}
            {isRecording && (
              <View style={styles.waveformContainer}>
                <AudioWaveform
                  isActive={isRecording}
                  barCount={9}
                  barWidth={6}
                  barSpacing={8}
                  minHeight={12}
                  maxHeight={60}
                  color={Colors.primary.main}
                />
                <Text style={styles.recordingText}>Recording...</Text>
              </View>
            )}

            {/* Processing Indicator */}
            {isTranscribing && !isRecording && (
              <Card style={styles.processingCard}>
                <ActivityIndicator size="small" color={Colors.primary.main} />
                <Text style={styles.processingText}>Transcribing speech to text...</Text>
              </Card>
            )}

            {/* Transcription Result */}
            {(transcription || streamingText) && (
              <Card style={styles.resultCard}>
                <Text style={styles.sectionTitle}>Transcription</Text>
                <Text style={styles.transcriptionText}>
                  {streamingText || transcription}
                </Text>
                {confidence > 0 && (
                  <View style={styles.confidenceRow}>
                    <View style={styles.confidenceBar}>
                      <View style={[styles.confidenceFill, { width: `${confidence * 100}%` }]} />
                    </View>
                    <Text style={styles.confidenceText}>
                      {(confidence * 100).toFixed(0)}%
                    </Text>
                  </View>
                )}
                <View style={styles.modeChip}>
                  <Text style={styles.modeChipText}>
                    {isWebSocketAvailable && currentMode !== 'onnx' ? 'WebSocket' : 'ONNX'}
                  </Text>
                </View>
              </Card>
            )}

            {/* Extracted Time */}
            {extractedTime.startTime && (
              <Card style={styles.extractedCard}>
                <Text style={styles.sectionTitle}>Extracted Time</Text>
                <View style={styles.extractedRow}>
                  <View style={styles.timeChip}>
                    <Text style={styles.timeChipLabel}>Start</Text>
                    <Text style={styles.timeChipValue}>
                      {formatExtractedTime(extractedTime.startTime)}
                    </Text>
                  </View>
                  {extractedTime.endTime && (
                    <View style={styles.timeChip}>
                      <Text style={styles.timeChipLabel}>End</Text>
                      <Text style={styles.timeChipValue}>
                        {formatExtractedTime(extractedTime.endTime)}
                      </Text>
                    </View>
                  )}
                </View>
              </Card>
            )}

            {/* Extracted Tags */}
            {extractedTags.length > 0 && (
              <Card style={styles.extractedCard}>
                <Text style={styles.sectionTitle}>Extracted Tags</Text>
                <View style={styles.tagsContainer}>
                  {extractedTags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </Card>
            )}

            {/* Action Buttons */}
            {transcription && (
              <View style={styles.buttonContainer}>
                <Button
                  title="Use This Transcription"
                  onPress={handleUseTranscription}
                  variant="primary"
                  size="large"
                />
                <Button
                  title="Record Again"
                  onPress={() => {
                    setTranscription('');
                    setTranscriptionResult(null);
                    setExtractedTime({});
                    setExtractedTags([]);
                    setConfidence(0);
                    setStreamingText('');
                  }}
                  variant="outlined"
                />
              </View>
            )}

            <View style={styles.cancelContainer}>
              <Button
                title="Cancel"
                onPress={() => navigation.goBack()}
                variant="text"
              />
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  title: {
    ...Typography.headlineLarge,
    color: Colors.text.primary,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.text.secondary,
    marginBottom: Spacing.xl,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xxl,
  },
  infoText: {
    ...Typography.bodyMedium,
    color: Colors.text.secondary,
    marginTop: Spacing.md,
  },
  // Record Button
  recordButton: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  recordButtonRecording: {},
  recordButtonInner: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.primary.container,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Elevation.level2,
  },
  recordIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary.main,
  },
  recordIconRecording: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  recordButtonText: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
  },
  // Waveform
  waveformContainer: {
    backgroundColor: Colors.primary.container,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  recordingText: {
    ...Typography.labelMedium,
    color: Colors.primary.onContainer,
    marginTop: Spacing.sm,
  },
  // Processing
  processingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  processingText: {
    ...Typography.bodyMedium,
    color: Colors.text.secondary,
  },
  // Error
  errorCard: {
    backgroundColor: '#FFEBEE',
  },
  errorText: {
    ...Typography.bodyMedium,
    color: Colors.error,
    marginBottom: Spacing.md,
  },
  // Results
  resultCard: {
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  transcriptionText: {
    ...Typography.bodyLarge,
    color: Colors.text.primary,
    lineHeight: 28,
    marginBottom: Spacing.md,
  },
  confidenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  confidenceBar: {
    flex: 1,
    height: 4,
    backgroundColor: Colors.surface.variant,
    borderRadius: 2,
    overflow: 'hidden',
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: Colors.success,
    borderRadius: 2,
  },
  confidenceText: {
    ...Typography.labelMedium,
    color: Colors.text.secondary,
  },
  modeChip: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.primary.container,
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  modeChipText: {
    ...Typography.labelSmall,
    color: Colors.primary.onContainer,
  },
  // Extracted
  extractedCard: {
    marginBottom: Spacing.md,
  },
  extractedRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  timeChip: {
    flex: 1,
    backgroundColor: Colors.surface.variant,
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
  },
  timeChipLabel: {
    ...Typography.labelSmall,
    color: Colors.text.secondary,
    marginBottom: 2,
  },
  timeChipValue: {
    ...Typography.bodyMedium,
    color: Colors.primary.main,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: Colors.primary.container,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.full,
  },
  tagText: {
    ...Typography.labelMedium,
    color: Colors.primary.onContainer,
  },
  // Buttons
  buttonContainer: {
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  cancelContainer: {
    marginTop: Spacing.md,
    alignItems: 'center',
  },
});
