/**
 * WebSocketService - 处理与 FunASR Docker 容器的 WebSocket 连接
 * 支持实时 PCM 音频流传输和文本接收
 */

export interface WebSocketConfig {
  url: string;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  heartbeatInterval?: number;
}

export interface TranscriptionChunk {
  text: string;
  isFinal: boolean;
  timestamp: number;
  confidence?: number;
}

export interface WebSocketStatus {
  connected: boolean;
  connecting: boolean;
  error: string | null;
  reconnectAttempts: number;
}

type MessageCallback = (chunk: TranscriptionChunk) => void;
type StatusCallback = (status: WebSocketStatus) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private messageCallbacks: Set<MessageCallback> = new Set();
  private statusCallbacks: Set<StatusCallback> = new Set();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private heartbeatTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private isIntentionallyClosed = false;

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 3000,
      maxReconnectAttempts: 5,
      heartbeatInterval: 30000,
      ...config,
    };
  }

  /**
   * 连接到 WebSocket 服务器
   */
  async connect(): Promise<void> {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected');
      return;
    }

    if (this.ws?.readyState === WebSocket.CONNECTING) {
      console.log('WebSocket is already connecting');
      return;
    }

    console.log('Connecting to FunASR WebSocket server:', this.config.url);
    this.updateStatus({ connecting: true, error: null });

    try {
      // 对于 React Native，需要使用适配器
      const WebSocketAdapter = require('ws');
      this.ws = new WebSocketAdapter(this.config.url);

      this.ws.onopen = this.handleOpen.bind(this);
      this.ws.onmessage = this.handleMessage.bind(this);
      this.ws.onclose = this.handleClose.bind(this);
      this.ws.onerror = this.handleError.bind(this);

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.updateStatus({
        connected: false,
        connecting: false,
        error: `Connection failed: ${error}`,
      });
      throw error;
    }
  }

  /**
   * 断开 WebSocket 连接
   */
  disconnect(): void {
    console.log('Disconnecting WebSocket...');
    this.isIntentionallyClosed = true;
    this.clearReconnectTimer();
    this.clearHeartbeatTimer();

    if (this.ws) {
      this.ws.close(1000, 'Client disconnect');
      this.ws = null;
    }

    this.updateStatus({
      connected: false,
      connecting: false,
      error: null,
      reconnectAttempts: 0,
    });
  }

  /**
   * 发送 PCM 音频数据
   * @param pcmData - PCM 音频数据 (Float32Array 或 ArrayBuffer)
   * @param sampleRate - 采样率
   * @param channels - 声道数
   */
  sendAudioData(pcmData: Float32Array | ArrayBuffer, sampleRate: number = 16000, channels: number = 1): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket is not connected');
    }

    try {
      // 将音频数据转换为二进制格式
      const audioData = this.prepareAudioData(pcmData);

      // 创建消息头
      const header = {
        type: 'audio',
        sampleRate,
        channels,
        timestamp: Date.now(),
      };

      // 发送头部信息
      this.ws.send(JSON.stringify(header));

      // 发送音频数据
      this.ws.send(audioData);

      console.log(`Sent audio data: ${audioData.byteLength} bytes, sampleRate: ${sampleRate}, channels: ${channels}`);
    } catch (error) {
      console.error('Failed to send audio data:', error);
      throw new Error(`Failed to send audio data: ${error}`);
    }
  }

  /**
   * 发送音频流结束信号
   */
  sendAudioEnd(): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      console.warn('WebSocket is not connected, cannot send audio end signal');
      return;
    }

    try {
      const endSignal = {
        type: 'audio_end',
        timestamp: Date.now(),
      };

      this.ws.send(JSON.stringify(endSignal));
      console.log('Sent audio end signal');
    } catch (error) {
      console.error('Failed to send audio end signal:', error);
    }
  }

  /**
   * 订阅转录结果消息
   */
  onMessage(callback: MessageCallback): () => void {
    this.messageCallbacks.add(callback);
    return () => this.messageCallbacks.delete(callback);
  }

  /**
   * 订阅连接状态变化
   */
  onStatusChange(callback: StatusCallback): () => void {
    this.statusCallbacks.add(callback);
    return () => this.statusCallbacks.delete(callback);
  }

  /**
   * 获取当前连接状态
   */
  getStatus(): WebSocketStatus {
    return {
      connected: this.ws?.readyState === WebSocket.OPEN,
      connecting: this.ws?.readyState === WebSocket.CONNECTING,
      error: null,
      reconnectAttempts: this.reconnectAttempts,
    };
  }

  /**
   * 检查是否已连接
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  // 私有方法

  private handleOpen(): void {
    console.log('WebSocket connected successfully');
    this.isIntentionallyClosed = false;
    this.reconnectAttempts = 0;

    this.updateStatus({
      connected: true,
      connecting: false,
      error: null,
      reconnectAttempts: 0,
    });

    this.startHeartbeat();
  }

  private handleMessage(event: any): void {
    try {
      const data = JSON.parse(event.data);

      if (data.type === 'transcription') {
        const chunk: TranscriptionChunk = {
          text: data.text || '',
          isFinal: data.isFinal || false,
          timestamp: data.timestamp || Date.now(),
          confidence: data.confidence,
        };

        console.log('Received transcription chunk:', chunk);
        this.messageCallbacks.forEach(callback => callback(chunk));
      } else if (data.type === 'error') {
        console.error('Server error:', data.message);
        this.updateStatus({
          connected: true,
          connecting: false,
          error: data.message,
        });
      } else {
        console.log('Unknown message type:', data.type);
      }
    } catch (error) {
      console.error('Failed to parse message:', error);
    }
  }

  private handleClose(event: CloseEvent): void {
    console.log('WebSocket closed:', event.code, event.reason);
    this.clearHeartbeatTimer();

    this.updateStatus({
      connected: false,
      connecting: false,
      error: event.reason || `Connection closed (${event.code})`,
      reconnectAttempts: this.reconnectAttempts,
    });

    // 自动重连（如果不是主动关闭）
    if (!this.isIntentionallyClosed && this.reconnectAttempts < this.config.maxReconnectAttempts!) {
      this.scheduleReconnect();
    }
  }

  private handleError(error: any): void {
    console.error('WebSocket error:', error);
    this.updateStatus({
      connected: false,
      connecting: false,
      error: error.message || 'WebSocket error occurred',
      reconnectAttempts: this.reconnectAttempts,
    });
  }

  private scheduleReconnect(): void {
    this.reconnectAttempts++;
    console.log(`Scheduling reconnect attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts} in ${this.config.reconnectInterval}ms`);

    this.reconnectTimer = setTimeout(() => {
      if (!this.isIntentionallyClosed) {
        this.connect().catch(err => {
          console.error('Reconnect failed:', err);
        });
      }
    }, this.config.reconnectInterval);
  }

  private startHeartbeat(): void {
    this.clearHeartbeatTimer();

    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        } catch (error) {
          console.error('Failed to send heartbeat:', error);
        }
      }
    }, this.config.heartbeatInterval);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private clearHeartbeatTimer(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private updateStatus(status: Partial<WebSocketStatus>): void {
    const currentStatus = this.getStatus();
    const newStatus = { ...currentStatus, ...status };
    this.statusCallbacks.forEach(callback => callback(newStatus));
  }

  /**
   * 准备音频数据用于传输
   * 将 Float32Array 或 ArrayBuffer 转换为二进制格式
   */
  private prepareAudioData(pcmData: Float32Array | ArrayBuffer): ArrayBuffer {
    if (pcmData instanceof Float32Array) {
      // 将 Float32Array 转换为 16 位 PCM
      const length = pcmData.length;
      const buffer = new ArrayBuffer(length * 2);
      const view = new DataView(buffer);

      for (let i = 0; i < length; i++) {
        // 将 [-1, 1] 范围的浮点数转换为 16 位整数
        const s = Math.max(-1, Math.min(1, pcmData[i]));
        view.setInt16(i * 2, s * 0x7FFF, true);
      }

      return buffer;
    } else {
      return pcmData;
    }
  }
}

export default WebSocketService;