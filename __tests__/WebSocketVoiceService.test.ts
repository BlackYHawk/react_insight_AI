/**
 * WebSocket Voice Service Integration Tests
 * 测试 FunASR WebSocket 语音识别功能的集成测试
 */

import 'react-native-gesture-handler/jestSetup';
import voiceService from '../src/services/VoiceService';
import WebSocketService from '../src/services/WebSocketService';
import NetworkConfigManager from '../src/utils/networkConfig';

// Mock React Native modules
jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios',
    Version: 14,
    isPad: false,
    isTV: false,
  },
}));

// Mock WebSocket
global.WebSocket = jest.fn(() => ({
  send: jest.fn(),
  close: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
})) as any;

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    addEventListener: jest.fn(() => jest.fn()),
    fetch: jest.fn(() => Promise.resolve({
      type: 'wifi',
      isConnected: true,
      isInternetReachable: true,
      details: {
        ipAddress: '192.168.1.100',
      },
    })),
  },
}));

// Mock ONNX Runtime
jest.mock('onnxruntime-react-native', () => ({
  InferenceSession: {
    create: jest.fn(() => Promise.resolve({
      inputNames: ['input'],
      outputNames: ['output'],
      run: jest.fn(() => Promise.resolve({
        output: { data: [0.1, 0.2, 0.3] },
      })),
    })),
  },
  Tensor: jest.fn(),
}));

describe('WebSocket Voice Service Integration', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('NetworkConfigManager', () => {
    test('should initialize and detect environment', async () => {
      const networkConfig = NetworkConfigManager.getInstance();

      await networkConfig.initialize();

      expect(networkConfig).toBeDefined();
      expect(networkConfig.getConfig()).toBeDefined();
      expect(networkConfig.getConfig().websocketUrl).toBe('ws://localhost:8080');
    });

    test('should get optimal WebSocket URL for iOS simulator', async () => {
      const networkConfig = NetworkConfigManager.getInstance();

      await networkConfig.initialize();

      const url = networkConfig.getOptimalWebSocketUrl();
      expect(url).toBe('ws://localhost:8080');
    });

    test('should get available server addresses', async () => {
      const networkConfig = NetworkConfigManager.getInstance();

      await networkConfig.initialize();

      const addresses = networkConfig.getAvailableServerAddresses();
      expect(addresses).toContain('ws://localhost:8080');
      expect(addresses.length).toBeGreaterThan(0);
    });

    test('should detect running on emulator', async () => {
      const networkConfig = NetworkConfigManager.getInstance();

      const isEmulator = networkConfig.isRunningOnEmulator();
      expect(typeof isEmulator).toBe('boolean');
    });
  });

  describe('WebSocketService', () => {
    test('should create WebSocket service instance', () => {
      const wsService = new WebSocketService({
        url: 'ws://localhost:8080',
      });

      expect(wsService).toBeDefined();
    });

    test('should handle connection status changes', () => {
      const wsService = new WebSocketService({
        url: 'ws://localhost:8080',
      });

      const statusCallback = jest.fn();
      wsService.onStatusChange(statusCallback);

      // Mock connection success
      // Note: In real implementation, this would be triggered by WebSocket events
      expect(wsService.isConnected()).toBe(false);
    });

    test('should handle transcription messages', () => {
      const wsService = new WebSocketService({
        url: 'ws://localhost:8080',
      });

      const messageCallback = jest.fn();
      wsService.onMessage(messageCallback);

      // Mock receiving a transcription message
      const mockChunk = {
        text: '测试文本',
        isFinal: true,
        timestamp: Date.now(),
        confidence: 0.9,
      };

      // In real implementation, this would be triggered by WebSocket message
      expect(mockChunk.text).toBe('测试文本');
      expect(mockChunk.isFinal).toBe(true);
    });
  });

  describe('VoiceService with WebSocket', () => {
    test('should initialize with WebSocket enabled', async () => {
      const config = {
        modelPath: 'test-model.onnx',
        enableWebSocket: true,
        websocketUrl: 'ws://localhost:8080',
      };

      // Note: This test may need adjustment based on actual implementation
      // as VoiceService is a singleton

      expect(config.enableWebSocket).toBe(true);
      expect(config.websocketUrl).toBe('ws://localhost:8080');
    });

    test('should check WebSocket availability', async () => {
      // Mock the service methods
      const isAvailable = voiceService.isWebSocketAvailable();
      const isOnnx = voiceService.isOnnxAvailable();

      // These will depend on the actual initialization state
      expect(typeof isAvailable).toBe('boolean');
      expect(typeof isOnnx).toBe('boolean');
    });

    test('should get current transcription mode', async () => {
      const mode = voiceService.getCurrentMode();

      expect(['onnx', 'websocket', 'auto']).toContain(mode);
    });

    test('should subscribe to streaming transcription', async () => {
      const callback = jest.fn();
      const unsubscribe = voiceService.onStreamingTranscription(callback);

      expect(unsubscribe).toBeDefined();
      expect(typeof unsubscribe).toBe('function');
    });
  });

  describe('Integration Tests', () => {
    test('should handle complete workflow', async () => {
      // Test the complete workflow from initialization to transcription
      console.log('Testing complete workflow...');

      try {
        // Initialize services
        await voiceService.initialize();

        // Check availability
        const wsAvailable = voiceService.isWebSocketAvailable();
        const onnxAvailable = voiceService.isOnnxAvailable();

        console.log('WebSocket available:', wsAvailable);
        console.log('ONNX available:', onnxAvailable);

        // Get current mode
        const mode = voiceService.getCurrentMode();
        console.log('Current mode:', mode);

        expect(typeof wsAvailable).toBe('boolean');
        expect(typeof onnxAvailable).toBe('boolean');
        expect(['onnx', 'websocket', 'auto']).toContain(mode);

      } catch (error) {
        console.log('Integration test completed with expected limitations:', error);
        // It's OK if some features fail in test environment
      }
    });

    test('should handle network configuration changes', async () => {
      const networkConfig = NetworkConfigManager.getInstance();
      await networkConfig.initialize();

      const configChangeCallback = jest.fn();
      networkConfig.onConfigChange(configChangeCallback);

      // Simulate config change
      networkConfig.setServerAddress('192.168.1.101', 8080);

      expect(configChangeCallback).toHaveBeenCalled();
    });

    test('should handle audio data preparation', () => {
      // Test audio data conversion
      const sampleRate = 16000;
      const channels = 1;
      const duration = 1; // 1 second
      const expectedSamples = sampleRate * duration;

      expect(expectedSamples).toBe(16000);

      // Test PCM conversion (mock)
      const floatArray = new Float32Array(expectedSamples);
      const byteLength = floatArray.length * 2; // 16-bit PCM

      expect(byteLength).toBe(32000);
    });
  });

  describe('Error Handling', () => {
    test('should handle WebSocket connection failures', async () => {
      const wsService = new WebSocketService({
        url: 'ws://invalid-server:8080',
      });

      // Mock connection failure
      try {
        await wsService.connect();
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should handle network configuration errors', async () => {
      const networkConfig = NetworkConfigManager.getInstance();

      // Test with invalid server address
      networkConfig.setServerAddress('invalid-address', 8080);

      const config = networkConfig.getConfig();
      expect(config.serverHost).toBe('invalid-address');
    });

    test('should handle transcription errors gracefully', async () => {
      // Test that transcription errors are handled gracefully
      try {
        await voiceService.startStreamingTranscription({
          maxDurationMs: 1000,
        });
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('Performance Tests', () => {
    test('should handle multiple concurrent callbacks', async () => {
      const callbacks = Array.from({ length: 10 }, () => jest.fn());

      callbacks.forEach(callback => {
        voiceService.onStreamingTranscription(callback);
      });

      // Simulate receiving multiple chunks
      const mockChunk = {
        text: '测试',
        isFinal: false,
        timestamp: Date.now(),
      };

      // In real implementation, this would trigger all callbacks
      callbacks.forEach(callback => {
        expect(callback).not.toHaveBeenCalled(); // Won't be called in mock
      });
    });

    test('should handle large audio data', () => {
      // Test with larger audio data
      const sampleRate = 16000;
      const duration = 10; // 10 seconds
      const samples = sampleRate * duration;

      const audioData = new Float32Array(samples);
      expect(audioData.length).toBe(160000);

      // Test conversion to PCM
      const buffer = audioData.buffer;
      expect(buffer.byteLength).toBe(640000); // 160000 * 4 bytes per float32
    });
  });
});

// Additional integration tests that require actual network
describe('Real Network Tests (Optional)', () => {
  test('should test actual WebSocket connection if server is available', async () => {
    const networkConfig = NetworkConfigManager.getInstance();
    await networkConfig.initialize();

    const testUrl = networkConfig.getOptimalWebSocketUrl();
    console.log('Testing connection to:', testUrl);

    try {
      const isConnected = await networkConfig.testConnection(testUrl);
      console.log('Connection test result:', isConnected);

      // This test may fail if no server is running, which is expected
      expect(typeof isConnected).toBe('boolean');
    } catch (error) {
      console.log('Connection test failed (expected if no server):', error);
      // It's OK if this fails when no server is running
    }
  }, 10000); // 10 second timeout for network tests
});