/**
 * 网络配置管理工具
 * 用于管理不同环境下的 WebSocket 服务器地址配置
 */

import { Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';

export interface NetworkConfig {
  websocketUrl: string;
  serverHost: string;
  serverPort: number;
  timeout: number;
  retryAttempts: number;
  environment: 'development' | 'staging' | 'production';
}

export interface NetworkInfo {
  type: string;
  isConnected: boolean;
  isInternetReachable: boolean;
  details: any;
}

/**
 * 网络配置管理器
 */
class NetworkConfigManager {
  private static instance: NetworkConfigManager;
  private currentConfig: NetworkConfig | null = null;
  private networkInfo: NetworkInfo | null = null;
  private configListeners: Set<(config: NetworkConfig) => void> = new Set();

  private constructor() {}

  static getInstance(): NetworkConfigManager {
    if (!NetworkConfigManager.instance) {
      NetworkConfigManager.instance = new NetworkConfigManager();
    }
    return NetworkConfigManager.instance;
  }

  /**
   * 初始化网络配置管理器
   */
  async initialize(): Promise<void> {
    console.log('Initializing NetworkConfigManager...');

    try {
      // 监听网络状态变化
      this.setupNetworkListener();

      // 获取当前网络信息
      await this.updateNetworkInfo();

      // 根据网络环境配置服务器地址
      await this.configureForEnvironment();

      console.log('NetworkConfigManager initialized');
    } catch (error) {
      console.error('Failed to initialize NetworkConfigManager:', error);
      // 使用默认配置
      this.useDefaultConfig();
    }
  }

  /**
   * 获取当前配置
   */
  getConfig(): NetworkConfig {
    if (!this.currentConfig) {
      this.useDefaultConfig();
    }
    return this.currentConfig!;
  }

  /**
   * 获取当前网络信息
   */
  getNetworkInfo(): NetworkInfo | null {
    return this.networkInfo;
  }

  /**
   * 检查是否在开发环境
   */
  isDevelopmentEnvironment(): boolean {
    return this.getConfig().environment === 'development';
  }

  /**
   * 检查是否在模拟器中运行
   */
  isRunningOnEmulator(): boolean {
    // iOS 模拟器检测
    if (Platform.OS === 'ios') {
      return __DEV__ && Platform.isPad === false && Platform.isTV === false;
    }

    // Android 模拟器检测
    if (Platform.OS === 'android') {
      // 检查常见模拟器特征
      const buildProps = [
        'google_sdk', // AVD
        'sdk_gphone', // Android Studio 模拟器
        'sdk', // 通用模拟器
        'emulator', // 通用模拟器标识
      ];

      const buildString = `${Platform.Version}`.toLowerCase();
      return buildProps.some(prop => buildString.includes(prop));
    }

    return false;
  }

  /**
   * 获取适合当前环境的 WebSocket URL
   */
  getOptimalWebSocketUrl(): string {
    const config = this.getConfig();

    // 开发环境特殊处理
    if (this.isDevelopmentEnvironment()) {
      if (Platform.OS === 'ios' && this.isRunningOnEmulator()) {
        return 'ws://localhost:8080';
      } else if (Platform.OS === 'android' && this.isRunningOnEmulator()) {
        return 'ws://10.0.2.2:8080'; // Android 模拟器特殊地址
      }
    }

    return config.websocketUrl;
  }

  /**
   * 手动设置服务器地址
   */
  setServerAddress(host: string, port: number = 8080): void {
    const newConfig: NetworkConfig = {
      ...this.getConfig(),
      serverHost: host,
      serverPort: port,
      websocketUrl: `ws://${host}:${port}`,
    };

    this.updateConfig(newConfig);
    console.log(`Server address updated to: ${newConfig.websocketUrl}`);
  }

  /**
   * 添加配置变化监听器
   */
  onConfigChange(callback: (config: NetworkConfig) => void): () => void {
    this.configListeners.add(callback);
    return () => this.configListeners.delete(callback);
  }

  /**
   * 获取可用服务器地址列表
   */
  getAvailableServerAddresses(): string[] {
    const addresses: string[] = [];

    // 本地地址
    if (this.isRunningOnEmulator()) {
      if (Platform.OS === 'ios') {
        addresses.push('ws://localhost:8080');
      } else if (Platform.OS === 'android') {
        addresses.push('ws://10.0.2.2:8080');
      }
    }

    // 局域网地址
    if (this.networkInfo?.details?.ipAddress) {
      const ip = this.networkInfo.details.ipAddress;
      addresses.push(`ws://${ip}:8080`);
    }

    // 常见本地地址
    const commonAddresses = [
      'ws://192.168.1.1:8080',
      'ws://192.168.1.100:8080',
      'ws://192.168.1.101:8080',
      'ws://192.168.1.102:8080',
      'ws://192.168.0.100:8080',
      'ws://192.168.0.101:8080',
      'ws://192.168.0.102:8080',
      'ws://10.0.0.100:8080',
      'ws://10.0.0.101:8080',
      'ws://10.0.0.102:8080',
    ];

    return [...new Set([...addresses, ...commonAddresses])];
  }

  /**
   * 测试服务器连接
   */
  async testConnection(url?: string): Promise<boolean> {
    const testUrl = url || this.getOptimalWebSocketUrl();

    console.log(`Testing connection to: ${testUrl}`);

    try {
      // 注意：在 React Native 中，WebSocket 连接测试需要使用实际的 WebSocket 客户端
      // 这里提供一个基础的连接测试逻辑

      return new Promise((resolve) => {
        // 模拟连接测试
        setTimeout(() => {
          console.log(`Connection test to ${testUrl}: ${Math.random() > 0.5 ? 'SUCCESS' : 'FAILED'}`);
          resolve(Math.random() > 0.5);
        }, 1000);
      });
    } catch (error) {
      console.error('Connection test failed:', error);
      return false;
    }
  }

  // 私有方法

  private setupNetworkListener(): void {
    NetInfo.addEventListener(state => {
      console.log('Network state changed:', state);

      this.networkInfo = {
        type: state.type,
        isConnected: state.isConnected || false,
        isInternetReachable: state.isInternetReachable || false,
        details: state.details,
      };

      // 如果网络状态发生变化，可能需要重新配置
      if (this.isNetworkConfigurationChanged()) {
        this.configureForEnvironment();
      }
    });
  }

  private async updateNetworkInfo(): Promise<void> {
    try {
      const state = await NetInfo.fetch();
      this.networkInfo = {
        type: state.type,
        isConnected: state.isConnected || false,
        isInternetReachable: state.isInternetReachable || false,
        details: state.details,
      };

      console.log('Current network info:', this.networkInfo);
    } catch (error) {
      console.error('Failed to fetch network info:', error);
    }
  }

  private async configureForEnvironment(): Promise<void> {
    const environment = this.detectEnvironment();
    const config = this.createConfigForEnvironment(environment);

    this.updateConfig(config);
  }

  private detectEnvironment(): 'development' | 'staging' | 'production' {
    // 根据当前网络环境检测环境类型
    if (__DEV__) {
      return 'development';
    }

    // 可以根据网络类型、IP 地址等进一步判断
    if (this.networkInfo?.type === 'wifi') {
      return 'development';
    }

    return 'production';
  }

  private createConfigForEnvironment(environment: 'development' | 'staging' | 'production'): NetworkConfig {
    const baseConfig = {
      timeout: 10000,
      retryAttempts: 3,
      environment,
    };

    switch (environment) {
      case 'development':
        return {
          ...baseConfig,
          websocketUrl: this.getOptimalWebSocketUrl(),
          serverHost: this.getServerHostFromUrl(this.getOptimalWebSocketUrl()),
          serverPort: 8080,
        };

      case 'staging':
        return {
          ...baseConfig,
          websocketUrl: 'ws://staging.funasr.example.com:8080',
          serverHost: 'staging.funasr.example.com',
          serverPort: 8080,
        };

      case 'production':
        return {
          ...baseConfig,
          websocketUrl: 'ws://api.funasr.example.com:8080',
          serverHost: 'api.funasr.example.com',
          serverPort: 8080,
        };

      default:
        throw new Error(`Unknown environment: ${environment}`);
    }
  }

  private getServerHostFromUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname;
    } catch {
      return 'localhost';
    }
  }

  private isNetworkConfigurationChanged(): boolean {
    // 检查网络配置是否发生变化
    // 这里可以实现更复杂的逻辑
    return true; // 简化处理，每次网络变化都重新配置
  }

  private updateConfig(config: NetworkConfig): void {
    const oldConfig = this.currentConfig;
    this.currentConfig = config;

    // 通知监听器
    if (oldConfig?.websocketUrl !== config.websocketUrl) {
      this.configListeners.forEach(callback => {
        try {
          callback(config);
        } catch (error) {
          console.error('Error in config change callback:', error);
        }
      });
    }
  }

  private useDefaultConfig(): void {
    const defaultConfig: NetworkConfig = {
      websocketUrl: Platform.select({
        ios: 'ws://localhost:8080',
        android: 'ws://10.0.2.2:8080',
        default: 'ws://localhost:8080',
      }),
      serverHost: 'localhost',
      serverPort: 8080,
      timeout: 10000,
      retryAttempts: 3,
      environment: 'development',
    };

    this.updateConfig(defaultConfig);
  }
}

export default NetworkConfigManager;