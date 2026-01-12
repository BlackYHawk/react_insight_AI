/**
 * Mock implementation of react-native-audio-recorder-player
 * This is a temporary stub to allow the app to build without the actual dependency
 */

// Type definitions
export type AudioSet = Record<string, any>;
export type RecordBackType = {
  currentPosition: number;
  currentDuration: number;
};

class AudioRecorderPlayerMock {
  private listeners: ((data: RecordBackType) => void)[] = [];

  async startRecorder(
    _path?: string,
    _audioSet?: AudioSet,
    _enableCallback?: boolean
  ): Promise<string> {
    console.warn('AudioRecorderPlayerMock: startRecorder called (mock implementation)');
    return 'mock_recording_path';
  }

  async stopRecorder(): Promise<string> {
    console.warn('AudioRecorderPlayerMock: stopRecorder called (mock implementation)');
    return 'mock_recording_path';
  }

  addRecordBackListener(callback: (data: RecordBackType) => void): void {
    this.listeners.push(callback);
  }

  removeRecordBackListener(): void {
    this.listeners = [];
  }

  // Simulate recording updates
  simulateProgress(currentPosition: number): void {
    this.listeners.forEach(callback => {
      callback({
        currentPosition,
        currentDuration: 60000,
      });
    });
  }
}

export default new AudioRecorderPlayerMock();
