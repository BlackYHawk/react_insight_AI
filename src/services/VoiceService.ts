import { Platform } from 'react-native';
import * as Ort from 'onnxruntime-react-native';
import { check, request, PERMISSIONS, RESULTS, Permission } from 'react-native-permissions';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import type { AudioSet, RecordBackType } from 'react-native-audio-recorder-player';
import * as RNFS from 'react-native-fs';
import WebSocketService, { TranscriptionChunk, WebSocketStatus } from './WebSocketService';
import NetworkConfigManager from '../utils/networkConfig';

// FunASR vocabulary for Chinese character decoding
// This is a simplified vocabulary - in production, load from model assets
const FUNASR_VOCAB: string[] = [
  '<blank>', '<unk>', '</s>', '的', '一', '是', '了', '不', '在', '有',
  '我', '他', '这', '中', '大', '来', '上', '个', '国', '人',
  '为', '以', '到', '说', '们', '和', '地', '出', '就', '时',
  '也', '年', '会', '可', '要', '能', '那', '后', '过', '多',
  '自', '对', '着', '生', '从', '都', '你', '两', '其', '然',
  '所', '没', '被', '与', '三', '之', '而', '进', '于', '最',
  '用', '天', '去', '还', '把', '好', '只', '如', '事', '些',
  '没', '看', '家', '什', '么', '很', '当', '起', '下', '以',
  '经', '发', '成', '她', '但', '现', '新', '样', '道', '开',
  '让', '己', '面', '向', '定', '因', '前', '主', '里', '想',
  // Add more characters as needed from actual FunASR vocabulary
  '明', '天', '午', '三', '点', '开', '会', '讨', '论', '项', '目', '进', '度',
  '今', '日', '议', '程', '安', '排', '工', '作', '任', '务', '完',
];

export interface TranscriptionResult {
  text: string;
  confidence: number;
  durationMs: number;
}

export interface VoiceRecordingOptions {
  sampleRate?: number;
  channels?: number;
  bitsPerSample?: number;
  maxDurationMs?: number;
  enableWebSocket?: boolean;
  websocketUrl?: string;
}

export interface VoiceServiceConfig {
  modelPath: string;
  numThreads?: number;
  enableProfiling?: boolean;
  enableWebSocket?: boolean;
  websocketUrl?: string;
}

export type TranscriptionMode = 'onnx' | 'websocket' | 'auto';

export interface StreamingTranscriptionCallback {
  (chunk: TranscriptionChunk): void;
}

/**
 * VoiceService handles speech recognition using FunASR ONNX model or WebSocket streaming
 * Features:
 * - ONNX Runtime Mobile integration (offline)
 * - WebSocket streaming to FunASR Docker (online)
 * - Voice recording and audio capture
 * - Speech-to-text transcription
 * - Chinese language support
 * - Real-time streaming transcription
 * - Fallback between modes
 */
class VoiceService {
  private session: Ort.InferenceSession | null = null;
  private isInitialized: boolean = false;
  private isRecording: boolean = false;
  private config: VoiceServiceConfig;
  private webSocketService: WebSocketService | null = null;
  private currentMode: TranscriptionMode = 'auto';
  private streamingCallbacks: Set<StreamingTranscriptionCallback> = new Set();
  private accumulatedText: string = '';
  private isWebSocketConnected: boolean = false;
  private recordingStartTime: number = 0;
  private audioRecordingInterval: ReturnType<typeof setInterval> | null = null;
  private currentRecordingPath: string = '';
  private recordingSampleRate: number = 16000;

  constructor(config: VoiceServiceConfig) {
    // Get network configuration
    const networkConfig = NetworkConfigManager.getInstance();

    this.config = {
      numThreads: 4,
      enableProfiling: false,
      enableWebSocket: false,
      websocketUrl: networkConfig.getOptimalWebSocketUrl(),
      ...config,
    };

    // Initialize WebSocket service if enabled
    if (this.config.enableWebSocket) {
      this.webSocketService = new WebSocketService({
        url: this.config.websocketUrl!,
      });

      // Set up WebSocket event handlers
      this.webSocketService.onMessage(this.handleWebSocketMessage.bind(this));
      this.webSocketService.onStatusChange(this.handleWebSocketStatus.bind(this));

      // Listen for network configuration changes
      networkConfig.onConfigChange((newConfig) => {
        console.log('Network config changed, updating WebSocket URL:', newConfig.websocketUrl);
        if (this.webSocketService) {
          // Update WebSocket URL if connection is not active
          if (!this.webSocketService.isConnected()) {
            this.config.websocketUrl = newConfig.websocketUrl;
          }
        }
      });
    }
  }

  /**
   * Copy model from Android assets to document directory
   * ONNX Runtime React Native cannot directly read from assets
   */
  private async prepareModelPath(): Promise<string> {
    if (Platform.OS !== 'android') {
      return this.config.modelPath;
    }

    const modelFileName = 'funasr-fp32-model.onnx';
    const destPath = `${RNFS.DocumentDirectoryPath}/${modelFileName}`;

    // Check if model already exists in document directory
    const exists = await RNFS.exists(destPath);
    if (exists) {
      console.log('Model already exists at:', destPath);
      return destPath;
    }

    // Copy from assets to document directory
    try {
      console.log('Copying model from assets to document directory...');
      await RNFS.copyFileAssets('models/funasr-fp32/model.onnx', destPath);
      console.log('Model copied to:', destPath);
      return destPath;
    } catch (error) {
      console.error('Failed to copy model from assets:', error);
      throw error;
    }
  }

  /**
   * Initialize VoiceService (ONNX and/or WebSocket)
   * Should be called once at app startup
   */
  async initialize(): Promise<void> {
    try {
      console.log('Initializing VoiceService...');
      console.log('Platform:', Platform.OS);
      console.log('WebSocket enabled:', this.config.enableWebSocket);

      // Initialize network configuration manager
      const networkConfig = NetworkConfigManager.getInstance();
      await networkConfig.initialize();

      // Update WebSocket URL from network config
      const optimalUrl = networkConfig.getOptimalWebSocketUrl();
      this.config.websocketUrl = optimalUrl;
      console.log('WebSocket URL:', this.config.websocketUrl);

      let onnxSuccess = false;
      let websocketSuccess = false;

      // Initialize ONNX Runtime if model path is provided
      if (this.config.modelPath) {
        try {
          // Prepare model path (copy from assets on Android)
          const modelPath = await this.prepareModelPath();
          console.log('Model path:', modelPath);

          const sessionOptions: Ort.InferenceSession.SessionOptions = {
            graphOptimizationLevel: 'all',
          };

          console.log('Creating ONNX session...');
          this.session = await Ort.InferenceSession.create(
            modelPath,
            sessionOptions
          );

          onnxSuccess = true;
          console.log('✅ ONNX Runtime initialized successfully');
        } catch (onnxError: any) {
          console.warn('⚠️ ONNX Runtime initialization failed:', onnxError.message);
          this.session = null;
        }
      }

      // Initialize WebSocket service if enabled
      if (this.config.enableWebSocket && this.webSocketService) {
        try {
          console.log('Connecting to WebSocket server...');
          await this.webSocketService.connect();
          websocketSuccess = true;
          console.log('✅ WebSocket connected successfully');
        } catch (wsError: any) {
          console.warn('⚠️ WebSocket connection failed:', wsError.message);
          // Try alternative URLs if available
          const alternativeUrls = networkConfig.getAvailableServerAddresses()
            .filter(url => url !== this.config.websocketUrl);

          for (const altUrl of alternativeUrls.slice(0, 2)) { // Try up to 2 alternatives
            try {
              console.log(`Trying alternative WebSocket URL: ${altUrl}`);
              this.webSocketService = new WebSocketService({ url: altUrl });
              this.webSocketService.onMessage(this.handleWebSocketMessage.bind(this));
              this.webSocketService.onStatusChange(this.handleWebSocketStatus.bind(this));
              await this.webSocketService.connect();
              this.config.websocketUrl = altUrl;
              websocketSuccess = true;
              console.log(`✅ Connected to alternative WebSocket URL: ${altUrl}`);
              break;
            } catch (altError) {
              console.warn(`Alternative WebSocket URL failed: ${altUrl}`, altError);
            }
          }
        }
      }

      // Determine available modes
      if (onnxSuccess && websocketSuccess) {
        this.currentMode = 'auto';
        console.log('ℹ️ Both ONNX and WebSocket modes are available');
      } else if (onnxSuccess) {
        this.currentMode = 'onnx';
        console.log('ℹ️ Only ONNX mode is available (offline)');
      } else if (websocketSuccess) {
        this.currentMode = 'websocket';
        console.log('ℹ️ Only WebSocket mode is available (online)');
      } else {
        throw new Error('No transcription mode is available');
      }

      this.isInitialized = true;
      console.log('✅ VoiceService initialization completed');
    } catch (error) {
      console.error('❌ Failed to initialize VoiceService:', error);
      this.isInitialized = false;
      this.session = null;

      // Don't throw - allow app to continue with limited functionality
      console.log('ℹ️ VoiceService initialization failed, but app will continue');
    }
  }

  /**
   * Check if ONNX Runtime is available and working
   */
  isOnnxAvailable(): boolean {
    return this.isInitialized && this.session !== null;
  }

  /**
   * Check if WebSocket is available and connected
   */
  isWebSocketAvailable(): boolean {
    return this.isInitialized && this.webSocketService !== null && this.isWebSocketConnected;
  }

  /**
   * Check if the service is initialized (but transcription may not be available)
   */
  isServiceInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Get current transcription mode
   */
  getCurrentMode(): TranscriptionMode {
    return this.currentMode;
  }

  /**
   * Get WebSocket connection status
   */
  getWebSocketStatus(): WebSocketStatus | null {
    return this.webSocketService?.getStatus() || null;
  }

  /**
   * Subscribe to streaming transcription updates
   */
  onStreamingTranscription(callback: StreamingTranscriptionCallback): () => void {
    this.streamingCallbacks.add(callback);
    return () => this.streamingCallbacks.delete(callback);
  }

  /**
   * Start streaming transcription with WebSocket
   * Note: This uses AudioRecorderPlayer (mocked for now) with periodic file reading.
   * For true real-time streaming with minimal latency, consider using a library that
   * supports raw PCM streaming like react-native-live-audio-stream.
   * TODO: Replace mock with actual react-native-audio-recorder-player when dependency is available.
   */
  async startStreamingTranscription(
    options: VoiceRecordingOptions = {},
    callback?: StreamingTranscriptionCallback
  ): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('VoiceService not initialized. Call initialize() first.');
    }

    if (!this.isWebSocketAvailable()) {
      throw new Error('WebSocket is not available. Use startRecording() for ONNX mode instead.');
    }

    if (this.isRecording) {
      throw new Error('Recording already in progress');
    }

    if (callback) {
      this.streamingCallbacks.add(callback);
    }

    const {
      sampleRate = 16000,
      channels = 1,
      maxDurationMs = 60000,
    } = options;

    try {
      console.log('Starting streaming transcription...');
      console.log(`Streaming config: ${sampleRate}Hz, ${channels} channel(s)`);

      // Request microphone permission
      await this.requestMicrophonePermission();

      // Reset state
      this.recordingStartTime = Date.now();
      this.recordingSampleRate = sampleRate;
      this.accumulatedText = '';

      // Generate recording file path
      // Note: On Android, use .amr extension for AMR_NB format
      const timestamp = Date.now();
      const streamingExtension = Platform.OS === 'android' ? 'amr' : 'wav';
      this.currentRecordingPath = Platform.select({
        ios: `${RNFS.CachesDirectoryPath}/streaming_${timestamp}.${streamingExtension}`,
        android: `${RNFS.CachesDirectoryPath}/streaming_${timestamp}.${streamingExtension}`,
        default: `streaming_${timestamp}.${streamingExtension}`,
      }) as string;

      // Configure audio settings for PCM/WAV format (better for streaming)
      // Note: On Android, use AMR_NB for better compatibility as PCM may not work on all devices
      const audioSet: AudioSet = Platform.OS === 'android' ? {
        // Android settings - use AMR for better compatibility
        AudioEncoderAndroid: 1, // AMR_NB (more compatible than PCM)
        AudioSourceAndroid: 1, // MIC
        OutputFormatAndroid: 3, // AMR_NB
      } : {
        // iOS settings
        AVEncoderAudioQualityKeyIOS: 127,
        AVNumberOfChannelsKeyIOS: channels,
        AVSampleRateKeyIOS: sampleRate,
        AVFormatIDKeyIOS: 'lpcm', // Linear PCM for streaming
      };

      console.log('Starting streaming recorder with path:', this.currentRecordingPath);

      // Start recording first, then add listener
      // This prevents issues if startRecorder fails
      try {
        await AudioRecorderPlayer.startRecorder(
          this.currentRecordingPath,
          audioSet,
          true
        );
      } catch (recorderError: any) {
        console.error('Failed to start recorder:', recorderError);
        throw new Error(`Failed to start audio recorder: ${recorderError.message || recorderError}`);
      }

      this.isRecording = true;

      // Add recording listener for metering and periodic data sending
      AudioRecorderPlayer.addRecordBackListener((e: RecordBackType) => {
        // Check max duration
        if (e.currentPosition >= maxDurationMs) {
          console.log('Max streaming duration reached, stopping...');
          this.stopStreamingTranscription();
        }
      });

      // Set up interval to read and send audio chunks to WebSocket
      // This provides pseudo-streaming by reading the file periodically
      let lastReadPosition = 0;
      const chunkIntervalMs = 200; // Read every 200ms

      this.audioRecordingInterval = setInterval(async () => {
        if (!this.isRecording || !this.currentRecordingPath) {
          return;
        }

        try {
          // Check if file exists and get its size
          const fileInfo = await RNFS.stat(this.currentRecordingPath);
          const currentSize = fileInfo.size;

          // If there's new data, read and send it
          if (currentSize > lastReadPosition) {
            const newDataSize = currentSize - lastReadPosition;

            // Read the new chunk
            const base64Chunk = await RNFS.read(
              this.currentRecordingPath,
              newDataSize,
              lastReadPosition,
              'base64'
            );

            // Convert base64 to ArrayBuffer
            const binaryString = atob(base64Chunk);
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
            }

            // Convert to Float32Array for WebSocket
            // Assuming 16-bit PCM little-endian
            const pcmData = new Float32Array(bytes.length / 2);
            const dataView = new DataView(bytes.buffer);
            for (let i = 0; i < pcmData.length; i++) {
              const int16 = dataView.getInt16(i * 2, true);
              pcmData[i] = int16 / 32768.0;
            }

            // Send to WebSocket
            if (this.webSocketService && this.isWebSocketConnected) {
              this.webSocketService.sendAudioData(pcmData, sampleRate, channels);
            }

            lastReadPosition = currentSize;
          }
        } catch (readError) {
          // File might not exist yet or other read error
          console.debug('Streaming read error (may be normal during startup):', readError);
        }
      }, chunkIntervalMs);

      console.log('Streaming transcription started');

      // If WebSocket is not connected, fall back to simulation for development
      if (!this.isWebSocketConnected) {
        console.log('WebSocket not connected, using simulation mode');
        this.simulateStreamingTranscription(maxDurationMs);
      }
    } catch (error) {
      console.error('Failed to start streaming transcription:', error);
      this.isRecording = false;
      AudioRecorderPlayer.removeRecordBackListener();
      throw new Error(`Failed to start streaming transcription: ${error}`);
    }
  }

  /**
   * Stop streaming transcription
   */
  async stopStreamingTranscription(): Promise<TranscriptionResult | null> {
    if (!this.isRecording) {
      console.warn('stopStreamingTranscription called but no recording in progress');
      return null;
    }

    try {
      console.log('Stopping streaming transcription...');

      // Stop the recording interval
      if (this.audioRecordingInterval) {
        clearInterval(this.audioRecordingInterval);
        this.audioRecordingInterval = null;
      }

      // Stop the audio recorder
      try {
        await AudioRecorderPlayer.stopRecorder();
        AudioRecorderPlayer.removeRecordBackListener();
      } catch (stopError) {
        console.warn('Error stopping recorder:', stopError);
      }

      this.isRecording = false;

      // Calculate actual recording duration
      const durationMs = Date.now() - this.recordingStartTime;

      // Send end signal to WebSocket
      if (this.webSocketService) {
        this.webSocketService.sendAudioEnd();
      }

      // Clean up temporary recording file
      if (this.currentRecordingPath) {
        try {
          await RNFS.unlink(this.currentRecordingPath);
        } catch {}
        this.currentRecordingPath = '';
      }

      // Return the final transcription result
      const result: TranscriptionResult = {
        text: this.accumulatedText,
        confidence: 0.9, // WebSocket mode would provide actual confidence
        durationMs: durationMs,
      };

      console.log('Streaming transcription stopped:', result);

      return result;
    } catch (error) {
      console.error('Failed to stop streaming transcription:', error);
      throw new Error(`Failed to stop streaming transcription: ${error}`);
    }
  }

  /**
   * Send audio chunk to WebSocket during streaming
   */
  sendAudioChunk(pcmData: Float32Array | ArrayBuffer, sampleRate: number = 16000): void {
    if (!this.isRecording || !this.isWebSocketAvailable()) {
      throw new Error('Not in streaming mode or WebSocket not available');
    }

    if (this.webSocketService) {
      this.webSocketService.sendAudioData(pcmData, sampleRate, 1);
    }
  }

  /**
   * Start voice recording
   * Captures audio from microphone for transcription
   */
  async startRecording(options: VoiceRecordingOptions = {}): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('VoiceService not initialized. Call initialize() first.');
    }

    if (!this.isOnnxAvailable()) {
      console.warn('ONNX Runtime not available. Voice recording will not include transcription.');
    }

    if (this.isRecording) {
      throw new Error('Recording already in progress');
    }

    const {
      sampleRate = 16000,
      channels = 1,
      maxDurationMs = 60000, // 60 seconds max
    } = options;

    try {
      console.log('Starting voice recording...');
      console.log(`Audio config: ${sampleRate}Hz, ${channels} channel(s)`);

      // Request microphone permission
      await this.requestMicrophonePermission();

      // Reset state
      this.recordingStartTime = Date.now();
      this.recordingSampleRate = sampleRate;

      // Generate recording file path
      const timestamp = Date.now();
      const extension = Platform.OS === 'ios' ? 'm4a' : 'mp4';
      this.currentRecordingPath = Platform.select({
        ios: `${RNFS.CachesDirectoryPath}/recording_${timestamp}.${extension}`,
        android: `${RNFS.CachesDirectoryPath}/recording_${timestamp}.${extension}`,
        default: `recording_${timestamp}.${extension}`,
      }) as string;

      // Configure audio settings for speech recognition
      const audioSet: AudioSet = {
        // Android settings
        AudioEncoderAndroid: 3, // AAC
        AudioSourceAndroid: 1, // MIC
        OutputFormatAndroid: 2, // MPEG_4
        // iOS settings
        AVEncoderAudioQualityKeyIOS: 127, // max quality
        AVNumberOfChannelsKeyIOS: channels,
        AVSampleRateKeyIOS: sampleRate,
        AVFormatIDKeyIOS: 'aac',
      };

      console.log('Starting recorder with path:', this.currentRecordingPath);

      // Start recording first, then add listener
      // This prevents issues if startRecorder fails
      try {
        const uri = await AudioRecorderPlayer.startRecorder(
          this.currentRecordingPath,
          audioSet,
          true // Enable metering
        );
        console.log('Voice recording started:', uri);
      } catch (recorderError: any) {
        console.error('Failed to start recorder:', recorderError);
        throw new Error(`Failed to start audio recorder: ${recorderError.message || recorderError}`);
      }

      this.isRecording = true;

      // Add recording listener for metering/progress
      AudioRecorderPlayer.addRecordBackListener((e: RecordBackType) => {
        // Optional: Handle metering updates
        console.log('Recording progress:', e.currentPosition, 'ms');

        // Check max duration
        if (e.currentPosition >= maxDurationMs) {
          console.log('Max recording duration reached, stopping...');
          this.stopRecording();
        }
      });
    } catch (error) {
      console.error('Failed to start recording:', error);
      this.isRecording = false;
      AudioRecorderPlayer.removeRecordBackListener();
      throw new Error(`Failed to start recording: ${error}`);
    }
  }

  /**
   * Stop voice recording
   * Returns the recorded audio buffer for transcription
   */
  async stopRecording(): Promise<ArrayBuffer | null> {
    // If not recording, just return null instead of throwing
    if (!this.isRecording) {
      console.warn('stopRecording called but no recording in progress');
      return null;
    }

    // Mark as not recording immediately to prevent double-stop
    this.isRecording = false;

    try {
      console.log('Stopping voice recording...');

      // Remove listener first
      AudioRecorderPlayer.removeRecordBackListener();

      // Stop the recorder with error handling
      let result: string = '';
      try {
        result = await AudioRecorderPlayer.stopRecorder();
      } catch (stopError: any) {
        // MediaRecorder may throw if not properly started
        console.warn('stopRecorder warning:', stopError.message);
        // Continue to cleanup
      }

      const durationMs = Date.now() - this.recordingStartTime;
      console.log(`Voice recording stopped. Duration: ${durationMs}ms, File: ${result}`);

      // Read the recorded file and convert to PCM ArrayBuffer
      if (this.currentRecordingPath) {
        try {
          // Check if file exists
          const exists = await RNFS.exists(this.currentRecordingPath);
          if (!exists) {
            console.warn('Recording file does not exist:', this.currentRecordingPath);
            this.currentRecordingPath = '';
            return null;
          }

          // Read the audio file as base64
          const base64Audio = await RNFS.readFile(this.currentRecordingPath, 'base64');

          // Convert base64 to ArrayBuffer
          const binaryString = atob(base64Audio);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }

          console.log(`Read audio file: ${bytes.length} bytes`);

          // Clean up the temporary file
          try {
            await RNFS.unlink(this.currentRecordingPath);
          } catch {}
          this.currentRecordingPath = '';

          return bytes.buffer;
        } catch (readError) {
          console.error('Failed to read recorded audio file:', readError);
          // Clean up on error
          if (this.currentRecordingPath) {
            try {
              await RNFS.unlink(this.currentRecordingPath);
            } catch {}
            this.currentRecordingPath = '';
          }
          return null;
        }
      }

      return null;
    } catch (error) {
      console.error('Failed to stop recording:', error);
      // Ensure cleanup
      try {
        AudioRecorderPlayer.removeRecordBackListener();
      } catch {}
      if (this.currentRecordingPath) {
        try {
          await RNFS.unlink(this.currentRecordingPath);
        } catch {}
        this.currentRecordingPath = '';
      }
      // Don't throw, just return null
      return null;
    }
  }

  /**
   * Transcribe audio to text using the loaded ONNX model
   * @param audioBuffer - Raw audio data (PCM format)
   * @param sampleRate - Sample rate of the audio
   * @returns Transcription result with text and confidence
   */
  async transcribeAudio(audioBuffer: ArrayBuffer, sampleRate: number = 16000): Promise<TranscriptionResult> {
    if (!this.isInitialized || !this.session) {
      if (!this.isInitialized) {
        throw new Error('VoiceService not initialized. Call initialize() first.');
      }
      throw new Error('ONNX Runtime not available. Transcription cannot be performed.');
    }

    if (!this.isOnnxAvailable()) {
      throw new Error('ONNX Runtime not available. Transcription cannot be performed.');
    }

    try {
      console.log('Starting speech-to-text transcription...');
      const startTime = Date.now();

      // Preprocess audio (normalize, resample if needed)
      const processedAudio = await this.preprocessAudio(audioBuffer, sampleRate);

      // Run inference on the ONNX model
      const inputName = this.session.inputNames[0];
      const outputName = this.session.outputNames[0];

      const tensor = new Ort.Tensor('float32', processedAudio, [1, processedAudio.length]);
      const feeds: Record<string, Ort.Tensor> = {};
      feeds[inputName] = tensor;

      const results = await this.session.run(feeds);
      const output = results[outputName];

      // Post-process the output to extract text
      const transcription = this.postprocessOutput(output);

      const durationMs = Date.now() - startTime;
      console.log(`Transcription completed in ${durationMs}ms`);

      return {
        text: transcription.text,
        confidence: transcription.confidence,
        durationMs,
      };
    } catch (error) {
      console.error('Transcription failed:', error);
      throw new Error(`Transcription failed: ${error}`);
    }
  }

  /**
   * Record audio and transcribe in one operation
   * @param maxDurationMs - Maximum recording duration in milliseconds
   * @returns Transcription result
   */
  async recordAndTranscribe(maxDurationMs: number = 10000): Promise<TranscriptionResult> {
    await this.startRecording({ maxDurationMs });

    // Record for the specified duration
    await new Promise(resolve => setTimeout(resolve, maxDurationMs));

    const audioBuffer = await this.stopRecording();
    if (!audioBuffer) {
      throw new Error('No audio recorded');
    }

    return this.transcribeAudio(audioBuffer);
  }

  /**
   * Check if currently recording
   */
  isCurrentlyRecording(): boolean {
    return this.isRecording;
  }

  /**
   * Request microphone permission from the user
   */
  private async requestMicrophonePermission(): Promise<void> {
    console.log('Requesting microphone permission...');

    const permission: Permission = Platform.select({
      ios: PERMISSIONS.IOS.MICROPHONE,
      android: PERMISSIONS.ANDROID.RECORD_AUDIO,
      default: PERMISSIONS.ANDROID.RECORD_AUDIO,
    });

    try {
      // First check current permission status
      const currentStatus = await check(permission);
      console.log('Current permission status:', currentStatus);

      if (currentStatus === RESULTS.GRANTED) {
        console.log('Microphone permission already granted');
        return;
      }

      if (currentStatus === RESULTS.DENIED) {
        // Permission can be requested
        const requestResult = await request(permission);
        console.log('Permission request result:', requestResult);

        if (requestResult === RESULTS.GRANTED) {
          console.log('Microphone permission granted');
          return;
        } else if (requestResult === RESULTS.BLOCKED) {
          throw new Error(
            'Microphone permission is blocked. Please enable it in your device settings.'
          );
        } else {
          throw new Error('Microphone permission denied');
        }
      }

      if (currentStatus === RESULTS.BLOCKED) {
        throw new Error(
          'Microphone permission is blocked. Please enable it in your device settings.'
        );
      }

      if (currentStatus === RESULTS.UNAVAILABLE) {
        throw new Error('Microphone is not available on this device');
      }

      // For RESULTS.LIMITED or other statuses
      console.log('Microphone permission status:', currentStatus);
    } catch (error) {
      console.error('Failed to request microphone permission:', error);
      throw error;
    }
  }

  /**
   * Preprocess audio data before inference
   * - Normalize audio levels
   * - Resample if necessary
   * - Convert to model input format
   */
  private async preprocessAudio(audioBuffer: ArrayBuffer, _sampleRate: number): Promise<Float32Array> {
    // Target sample rate for FunASR model
    const targetSampleRate = 16000;
    const sourceSampleRate = _sampleRate;

    // Convert ArrayBuffer to Float32Array
    const dataView = new DataView(audioBuffer);
    const numSamples = audioBuffer.byteLength / 2; // Assuming 16-bit PCM
    let floatArray: Float32Array = new Float32Array(numSamples);

    // Convert 16-bit PCM to float32 [-1, 1]
    for (let i = 0; i < numSamples; i++) {
      const int16 = dataView.getInt16(i * 2, true); // little-endian
      floatArray[i] = int16 / 32768.0;
    }

    // Resample if necessary
    if (sourceSampleRate !== targetSampleRate) {
      floatArray = this.resampleAudio(floatArray, sourceSampleRate, targetSampleRate);
    }

    // Normalize audio levels
    floatArray = this.normalizeAudio(floatArray);

    // Apply pre-emphasis filter (high-pass filter to boost high frequencies)
    floatArray = this.applyPreEmphasis(floatArray, 0.97);

    return floatArray;
  }

  /**
   * Resample audio from source sample rate to target sample rate
   * Uses linear interpolation for simplicity
   */
  private resampleAudio(
    audio: Float32Array,
    sourceSampleRate: number,
    targetSampleRate: number
  ): Float32Array {
    if (sourceSampleRate === targetSampleRate) {
      return new Float32Array(audio);
    }

    const ratio = sourceSampleRate / targetSampleRate;
    const newLength = Math.round(audio.length / ratio);
    const result: Float32Array = new Float32Array(newLength);

    for (let i = 0; i < newLength; i++) {
      const srcIndex = i * ratio;
      const srcIndexFloor = Math.floor(srcIndex);
      const srcIndexCeil = Math.min(srcIndexFloor + 1, audio.length - 1);
      const fraction = srcIndex - srcIndexFloor;

      // Linear interpolation
      result[i] = audio[srcIndexFloor] * (1 - fraction) + audio[srcIndexCeil] * fraction;
    }

    return result;
  }

  /**
   * Normalize audio to have zero mean and unit variance
   */
  private normalizeAudio(audio: Float32Array): Float32Array {
    // Calculate mean
    let sum = 0;
    for (let i = 0; i < audio.length; i++) {
      sum += audio[i];
    }
    const mean = sum / audio.length;

    // Calculate standard deviation
    let sumSquares = 0;
    for (let i = 0; i < audio.length; i++) {
      sumSquares += (audio[i] - mean) ** 2;
    }
    const std = Math.sqrt(sumSquares / audio.length);

    // Normalize
    const result: Float32Array = new Float32Array(audio.length);
    const epsilon = 1e-10; // Avoid division by zero

    for (let i = 0; i < audio.length; i++) {
      result[i] = (audio[i] - mean) / (std + epsilon);
    }

    return result;
  }

  /**
   * Apply pre-emphasis filter to boost high frequencies
   * y[n] = x[n] - alpha * x[n-1]
   */
  private applyPreEmphasis(audio: Float32Array, alpha: number): Float32Array {
    const result: Float32Array = new Float32Array(audio.length);
    result[0] = audio[0];

    for (let i = 1; i < audio.length; i++) {
      result[i] = audio[i] - alpha * audio[i - 1];
    }

    return result;
  }

  /**
   * Post-process ONNX model output to extract text
   * Converts model output probabilities to text using vocabulary
   */
  private postprocessOutput(output: Ort.Tensor): { text: string; confidence: number } {
    try {
      const outputData = output.data as Float32Array;
      const outputDims = output.dims;

      // FunASR model typically outputs [batch, time_steps, vocab_size]
      // or [batch, time_steps] with token indices
      const isLogits = outputDims.length === 3;

      let tokens: number[] = [];
      let confidences: number[] = [];

      if (isLogits) {
        // Output is logits/probabilities - need to decode
        const timeSteps = outputDims[1] as number;
        const vocabSize = outputDims[2] as number;

        for (let t = 0; t < timeSteps; t++) {
          let maxProb = -Infinity;
          let maxIdx = 0;

          // Find the token with highest probability for this time step
          for (let v = 0; v < vocabSize; v++) {
            const prob = outputData[t * vocabSize + v];
            if (prob > maxProb) {
              maxProb = prob;
              maxIdx = v;
            }
          }

          tokens.push(maxIdx);
          // Convert logit to probability using softmax approximation
          confidences.push(Math.exp(maxProb) / (1 + Math.exp(maxProb)));
        }
      } else {
        // Output is already token indices
        for (let i = 0; i < outputData.length; i++) {
          tokens.push(Math.round(outputData[i]));
          confidences.push(1.0); // No confidence info available
        }
      }

      // Apply CTC decoding (remove blanks and repeated tokens)
      const decodedTokens = this.ctcDecode(tokens);

      // Convert tokens to text
      const text = this.tokensToText(decodedTokens);

      // Calculate average confidence
      const avgConfidence =
        confidences.length > 0
          ? confidences.reduce((a, b) => a + b, 0) / confidences.length
          : 0;

      return {
        text: text.trim(),
        confidence: Math.min(1.0, Math.max(0.0, avgConfidence)),
      };
    } catch (error) {
      console.error('Error in postprocessOutput:', error);
      return {
        text: '',
        confidence: 0,
      };
    }
  }

  /**
   * CTC decoding - remove blank tokens and merge repeated tokens
   */
  private ctcDecode(tokens: number[]): number[] {
    const blankToken = 0; // Typically blank is token 0
    const result: number[] = [];
    let prevToken = -1;

    for (const token of tokens) {
      if (token !== blankToken && token !== prevToken) {
        result.push(token);
      }
      prevToken = token;
    }

    return result;
  }

  /**
   * Convert token indices to text using vocabulary
   */
  private tokensToText(tokens: number[]): string {
    const text: string[] = [];

    for (const token of tokens) {
      // Skip special tokens
      if (token < 3) continue; // <blank>, <unk>, </s>

      if (token < FUNASR_VOCAB.length) {
        text.push(FUNASR_VOCAB[token]);
      } else {
        // Unknown token - skip or use <unk>
        console.warn(`Unknown token index: ${token}`);
      }
    }

    return text.join('');
  }

  /**
   * Clean up resources
   * Should be called when app is closing or service is no longer needed
   */
  async dispose(): Promise<void> {
    try {
      console.log('Disposing VoiceService...');

      // Stop any ongoing recording
      if (this.isRecording) {
        // Stop the recording interval if exists
        if (this.audioRecordingInterval) {
          clearInterval(this.audioRecordingInterval);
          this.audioRecordingInterval = null;
        }

        // Stop the audio recorder safely
        try {
          AudioRecorderPlayer.removeRecordBackListener();
          await AudioRecorderPlayer.stopRecorder();
        } catch (stopError) {
          console.warn('Error stopping recorder during dispose:', stopError);
        }

        this.isRecording = false;
      }

      // Clean up WebSocket service
      if (this.webSocketService) {
        this.webSocketService.disconnect();
        this.webSocketService = null;
      }

      // Clean up ONNX session
      if (this.session) {
        this.session = null;
      }

      // Clear callbacks
      this.streamingCallbacks.clear();

      // Reset state
      this.isInitialized = false;
      this.isRecording = false;
      this.isWebSocketConnected = false;
      this.accumulatedText = '';

      console.log('VoiceService disposed');
    } catch (error) {
      console.error('Error disposing VoiceService:', error);
    }
  }

  // Private methods for WebSocket event handling

  private handleWebSocketMessage(chunk: TranscriptionChunk): void {
    console.log('Received WebSocket transcription chunk:', chunk);

    // Accumulate text for final result
    if (chunk.text) {
      if (chunk.isFinal) {
        this.accumulatedText = chunk.text;
      } else {
        // For partial results, we might want to update the UI differently
        this.accumulatedText = chunk.text;
      }
    }

    // Notify all callbacks
    this.streamingCallbacks.forEach(callback => {
      try {
        callback(chunk);
      } catch (error) {
        console.error('Error in streaming transcription callback:', error);
      }
    });
  }

  private handleWebSocketStatus(status: WebSocketStatus): void {
    console.log('WebSocket status changed:', status);
    this.isWebSocketConnected = status.connected;

    if (status.error) {
      console.error('WebSocket error:', status.error);
    }
  }

  private simulateStreamingTranscription(durationMs: number): void {
    // Simulate streaming transcription for development/testing
    const chunks = [
      { text: '明', isFinal: false, timestamp: Date.now() },
      { text: '明天', isFinal: false, timestamp: Date.now() },
      { text: '明天下午', isFinal: false, timestamp: Date.now() },
      { text: '明天下午三点', isFinal: false, timestamp: Date.now() },
      { text: '明天下午三点开会', isFinal: false, timestamp: Date.now() },
      { text: '明天下午三点开会讨论', isFinal: false, timestamp: Date.now() },
      { text: '明天下午三点开会讨论项目', isFinal: false, timestamp: Date.now() },
      { text: '明天下午三点开会讨论项目进度', isFinal: true, timestamp: Date.now() },
    ];

    const chunkInterval = durationMs / chunks.length;
    let chunkIndex = 0;

    const sendChunk = () => {
      if (chunkIndex < chunks.length && this.isRecording) {
        const chunk = chunks[chunkIndex];
        this.handleWebSocketMessage(chunk);
        chunkIndex++;
        setTimeout(sendChunk, chunkInterval);
      }
    };

    // Start sending chunks
    setTimeout(sendChunk, 1000);
  }
}

// Export singleton instance with WebSocket support
// Note: This service supports multiple modes:
// 1. ONNX mode (offline) - if model is available
// 2. WebSocket mode (online) - if WebSocket server is available
// 3. Auto mode - uses the best available mode
//
// Check isOnnxAvailable() and isWebSocketAvailable() before using respective features.
//
// Model paths for ONNX Runtime React Native:
// - Android: Place model in android/app/src/main/assets/ and use relative path
// - iOS: Add model to Xcode project and use bundle resource path
export default new VoiceService({
  modelPath: Platform.select({
    // Android: ONNX Runtime RN expects path relative to assets folder
    android: 'file:///android_asset/models/funasr-fp32/model.onnx',
    // iOS: Use bundle path (requires adding model to Xcode project)
    ios: 'models/funasr-fp32/model.onnx',
    default: '',
  })!,
  enableWebSocket: false, // Disabled - using local ONNX model only
  websocketUrl: Platform.select({
    ios: 'ws://localhost:8080', // For iOS simulator
    android: 'ws://10.0.2.2:8080', // For Android emulator (maps to host localhost)
    default: 'ws://localhost:8080',
  }),
});
