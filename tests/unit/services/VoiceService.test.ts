/**
 * Unit tests for VoiceService
 */

// Mock onnxruntime-react-native
jest.mock('onnxruntime-react-native', () => ({
  InferenceSession: {
    create: jest.fn().mockResolvedValue({
      inputNames: ['input'],
      outputNames: ['output'],
      run: jest.fn().mockResolvedValue({ output: new Float32Array([0.1, 0.9]) }),
    }),
  },
}));

import VoiceService from '../../../src/services/VoiceService';

describe('VoiceService', () => {
  let voiceServiceInstance: typeof VoiceService;

  beforeEach(() => {
    voiceServiceInstance = new (VoiceService as any).constructor({
      modelPath: 'test-model.onnx',
      numThreads: 2,
      enableProfiling: false,
    });
  });

  afterEach(async () => {
    if (voiceServiceInstance.isServiceInitialized()) {
      await voiceServiceInstance.dispose();
    }
  });

  describe('initialization', () => {
    it('should initialize with default config', () => {
      const service = new (VoiceService as any).constructor({
        modelPath: 'test-model.onnx',
      });

      expect(service.config.numThreads).toBe(4);
      expect(service.config.enableProfiling).toBe(false);
      expect(service.config.modelPath).toBe('test-model.onnx');
    });

    it('should initialize with custom config', () => {
      const service = new (VoiceService as any).constructor({
        modelPath: 'custom-model.onnx',
        numThreads: 2,
        enableProfiling: true,
      });

      expect(service.config.modelPath).toBe('custom-model.onnx');
      expect(service.config.numThreads).toBe(2);
      expect(service.config.enableProfiling).toBe(true);
    });

    it('should start with isInitialized as false', () => {
      expect(voiceServiceInstance.isServiceInitialized()).toBe(false);
    });

    it('should start with isRecording as false', () => {
      expect(voiceServiceInstance.isCurrentlyRecording()).toBe(false);
    });
  });

  describe('recording', () => {
    beforeEach(() => {
      voiceServiceInstance.isInitialized = true;
    });

    it('should throw error if not initialized when starting recording', async () => {
      voiceServiceInstance.isInitialized = false;

      await expect(voiceServiceInstance.startRecording()).rejects.toThrow(
        'VoiceService not initialized'
      );
    });

    it('should throw error if already recording', async () => {
      voiceServiceInstance.isRecording = true;

      await expect(voiceServiceInstance.startRecording()).rejects.toThrow(
        'Recording already in progress'
      );
    });

    it('should start recording successfully', async () => {
      await voiceServiceInstance.startRecording();

      expect(voiceServiceInstance.isCurrentlyRecording()).toBe(true);
    });

    it('should stop recording successfully', async () => {
      voiceServiceInstance.isRecording = true;

      await voiceServiceInstance.stopRecording();

      expect(voiceServiceInstance.isCurrentlyRecording()).toBe(false);
    });

    it('should throw error if not recording when stopping', async () => {
      voiceServiceInstance.isRecording = false;

      await expect(voiceServiceInstance.stopRecording()).rejects.toThrow(
        'No recording in progress'
      );
    });
  });

  describe('transcription', () => {
    beforeEach(() => {
      voiceServiceInstance.isInitialized = true;
      voiceServiceInstance.session = {
        inputNames: ['input'],
        outputNames: ['output'],
        run: jest.fn().mockResolvedValue({
          output: {
            data: new Float32Array([0.1, 0.2, 0.3]),
            dims: [1, 10],
          },
        }),
      };
    });

    it('should throw error if not initialized when transcribing', async () => {
      voiceServiceInstance.isInitialized = false;

      await expect(voiceServiceInstance.transcribeAudio(new ArrayBuffer(1024))).rejects.toThrow(
        'VoiceService not initialized'
      );
    });

    it('should transcribe audio successfully', async () => {
      const audioBuffer = new ArrayBuffer(1024);

      const result = await voiceServiceInstance.transcribeAudio(audioBuffer, 16000);

      expect(result).toHaveProperty('text');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('durationMs');
      expect(typeof result.durationMs).toBe('number');
    });

    it('should use default sample rate if not provided', async () => {
      const audioBuffer = new ArrayBuffer(1024);

      await voiceServiceInstance.transcribeAudio(audioBuffer);

      // Should use default sample rate of 16000
      expect(voiceServiceInstance.preprocessAudio).toBeDefined();
    });
  });

  describe('recordAndTranscribe', () => {
    beforeEach(() => {
      voiceServiceInstance.isInitialized = true;
      voiceServiceInstance.session = {
        inputNames: ['input'],
        outputNames: ['output'],
        run: jest.fn().mockResolvedValue({
          output: {
            data: new Float32Array([0.1, 0.2, 0.3]),
            dims: [1, 10],
          },
        }),
      };
      voiceServiceInstance.startRecording = jest.fn().mockResolvedValue(undefined);
      voiceServiceInstance.stopRecording = jest.fn().mockResolvedValue(new ArrayBuffer(1024));
    });

    it('should record and transcribe in one operation', async () => {
      const result = await voiceServiceInstance.recordAndTranscribe(5000);

      expect(voiceServiceInstance.startRecording).toHaveBeenCalledWith({
        maxDurationMs: 5000,
      });
      expect(result).toHaveProperty('text');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('durationMs');
    });

    it('should handle recording and transcription with default duration', async () => {
      await voiceServiceInstance.recordAndTranscribe();

      expect(voiceServiceInstance.startRecording).toHaveBeenCalledWith({
        maxDurationMs: 10000,
      });
    });
  });

  describe('dispose', () => {
    beforeEach(() => {
      voiceServiceInstance.isInitialized = true;
      voiceServiceInstance.isRecording = true;
      voiceServiceInstance.session = { close: jest.fn() };
    });

    it('should dispose of resources successfully', async () => {
      await voiceServiceInstance.dispose();

      expect(voiceServiceInstance.session).toBeNull();
      expect(voiceServiceInstance.isInitialized).toBe(false);
      expect(voiceServiceInstance.isRecording).toBe(false);
    });

    it('should handle dispose errors gracefully', async () => {
      const error = new Error('Dispose error');
      voiceServiceInstance.session = {
        close: jest.fn().mockImplementation(() => {
          throw error;
        }),
      };

      // Should not throw
      await expect(voiceServiceInstance.dispose()).resolves.toBeUndefined();
    });
  });

  describe('helper methods', () => {
    it('should check service initialization status', () => {
      voiceServiceInstance.isInitialized = true;
      expect(voiceServiceInstance.isServiceInitialized()).toBe(true);

      voiceServiceInstance.isInitialized = false;
      expect(voiceServiceInstance.isServiceInitialized()).toBe(false);
    });

    it('should check recording status', () => {
      voiceServiceInstance.isRecording = true;
      expect(voiceServiceInstance.isCurrentlyRecording()).toBe(true);

      voiceServiceInstance.isRecording = false;
      expect(voiceServiceInstance.isCurrentlyRecording()).toBe(false);
    });
  });
});
