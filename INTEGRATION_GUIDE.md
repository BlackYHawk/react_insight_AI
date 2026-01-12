# FunASR WebSocket 语音识别集成指南

## 功能概述

本实现将 FunASR 官方 Docker 镜像与 React Native 应用集成，实现通过 WebSocket 传输 PCM 音频流并实时接收转录文本的功能。

### 核心特性

- ✅ **双模式支持**: 同时支持 ONNX 离线模式和 WebSocket 在线模式
- ✅ **实时流式转录**: WebSocket 模式下支持实时增量转录
- ✅ **自动网络发现**: 智能发现本地网络中的 FunASR 服务器
- ✅ **多平台兼容**: 支持 iOS 模拟器、Android 模拟器和真实设备
- ✅ **优雅降级**: 当 WebSocket 不可用时自动切换到 ONNX 模式
- ✅ **完整错误处理**: 包含连接重试、错误恢复和状态监控

## 文件结构

```
src/
├── services/
│   ├── WebSocketService.ts          # WebSocket 连接和消息处理
│   └── VoiceService.ts              # 增强的语音服务（支持双模式）
├── utils/
│   └── networkConfig.ts             # 网络配置管理
├── screens/
│   └── VoiceInputScreen.tsx         # 更新的语音输入界面
├── assets/
│   └── funasr-model/                # ONNX 模型文件
└── __tests__/
    └── WebSocketVoiceService.test.ts # 集成测试

docker/funasr-websocket/
├── Dockerfile                       # Docker 镜像构建文件
├── websocket_server.py              # FunASR WebSocket 服务器
├── docker-compose.yml               # Docker Compose 配置
├── requirements.txt                 # Python 依赖
└── README.md                        # 部署指南
```

## 快速开始

### 1. 部署 FunASR WebSocket 服务器

#### 方式一：Docker Compose（推荐）

```bash
# 进入 Docker 目录
cd docker/funasr-websocket

# 启动服务器
docker-compose up -d

# 查看日志
docker-compose logs -f
```

#### 方式二：直接运行 Python

```bash
# 安装依赖
pip install -r requirements.txt
pip install funasr

# 启动服务器
python websocket_server.py
```

### 2. 配置 React Native 应用

确保 `package.json` 包含必要的依赖：

```json
{
  "dependencies": {
    "@react-native-community/netinfo": "^11.4.1",
    "onnxruntime-react-native": "^1.23.2"
  }
}
```

### 3. 配置网络权限

**Android (android/app/src/main/AndroidManifest.xml):**

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

**iOS (ios/YourApp/Info.plist):**

```xml
<key>NSMicrophoneUsageDescription</key>
<string>需要麦克风权限进行语音识别</string>
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
</dict>
```

### 4. 运行应用

```bash
# iOS
npm run ios

# Android
npm run android
```

## 使用说明

### 基本使用

```typescript
import voiceService from './src/services/VoiceService';

// 初始化服务
await voiceService.initialize();

// 检查可用模式
const wsAvailable = voiceService.isWebSocketAvailable();
const onnxAvailable = voiceService.isOnnxAvailable();
const mode = voiceService.getCurrentMode();

console.log('WebSocket 可用:', wsAvailable);
console.log('ONNX 可用:', onnxAvailable);
console.log('当前模式:', mode);
```

### WebSocket 模式（推荐）

```typescript
// 订阅实时转录结果
const unsubscribe = voiceService.onStreamingTranscription((chunk) => {
  console.log('转录片段:', chunk.text);
  console.log('是否最终结果:', chunk.isFinal);
  console.log('置信度:', chunk.confidence);

  if (chunk.isFinal) {
    console.log('完整文本:', chunk.text);
  }
});

// 开始流式转录
await voiceService.startStreamingTranscription({
  sampleRate: 16000,
  channels: 1,
  maxDurationMs: 10000, // 10秒
});

// 停止转录
const result = await voiceService.stopStreamingTranscription();
console.log('最终结果:', result);
```

### ONNX 模式（离线备用）

```typescript
// 开始录音
await voiceService.startRecording({
  sampleRate: 16000,
  channels: 1,
  maxDurationMs: 10000,
});

// 停止录音并获取音频数据
const audioBuffer = await voiceService.stopRecording();

// 使用 ONNX 模型转录
const result = await voiceService.transcribeAudio(audioBuffer);
console.log('转录结果:', result.text);
```

### 网络配置管理

```typescript
import NetworkConfigManager from './src/utils/networkConfig';

const networkConfig = NetworkConfigManager.getInstance();

// 初始化网络配置
await networkConfig.initialize();

// 获取最优 WebSocket URL
const url = networkConfig.getOptimalWebSocketUrl();
console.log('WebSocket URL:', url);

// 获取可用服务器地址列表
const addresses = networkConfig.getAvailableServerAddresses();
console.log('可用服务器:', addresses);

// 手动设置服务器地址
networkConfig.setServerAddress('192.168.1.100', 8080);

// 监听配置变化
const unsubscribe = networkConfig.onConfigChange((config) => {
  console.log('配置已更新:', config.websocketUrl);
});
```

## 网络配置详解

### 1. 自动发现

系统会自动检测网络环境并选择合适的服务器地址：

- **iOS 模拟器**: `ws://localhost:8080`
- **Android 模拟器**: `ws://10.0.2.2:8080`
- **真实设备**: 自动检测本机 IP，如 `ws://192.168.1.100:8080`

### 2. 手动配置

如果自动发现失败，可以手动设置服务器地址：

```typescript
networkConfig.setServerAddress('192.168.1.100', 8080);
```

### 3. 多地址尝试

系统会自动尝试多个可能的服务器地址：

```typescript
const addresses = [
  'ws://localhost:8080',
  'ws://10.0.2.2:8080',
  'ws://192.168.1.100:8080',
  'ws://192.168.1.101:8080',
  // ...
];
```

## 故障排除

### 常见问题

#### 1. 连接被拒绝

**症状**:
```
WebSocket connection failed: connection refused
```

**解决方案**:
1. 检查服务器是否运行：`docker ps`
2. 检查端口是否开放：`netstat -tulpn | grep 8080`
3. 检查防火墙设置
4. 验证 IP 地址是否正确

#### 2. WebSocket 不可用

**症状**:
```
WebSocket available: false
```

**解决方案**:
1. 确保 FunASR 服务器已启动
2. 检查网络连接：`ping 192.168.1.100`
3. 验证防火墙允许端口 8080
4. 尝试手动设置服务器地址

#### 3. 转录无结果

**症状**:
```
Streaming text: (empty)
```

**解决方案**:
1. 检查麦克风权限
2. 验证音频格式（16kHz, 16-bit, PCM）
3. 查看服务器日志
4. 检查网络延迟

### 日志分析

#### 客户端日志

```typescript
// 启用详细日志
console.log('WebSocket 状态:', voiceService.getWebSocketStatus());
console.log('网络信息:', NetworkConfigManager.getInstance().getNetworkInfo());
```

#### 服务器日志

```bash
# Docker 部署
docker-compose logs -f funasr-websocket

# 直接运行
python websocket_server.py
```

### 网络测试

```bash
# 测试端口连通性
telnet 192.168.1.100 8080

# 测试 WebSocket 连接
wscat -c ws://192.168.1.100:8080
```

## 性能优化

### 1. 音频参数优化

```typescript
// 推荐配置
const audioConfig = {
  sampleRate: 16000,      // 16kHz 采样率
  channels: 1,            // 单声道
  bitsPerSample: 16,      // 16 位深度
  maxDurationMs: 30000,   // 最大 30 秒录音
};
```

### 2. 网络优化

```typescript
// 网络配置优化
const networkConfig = {
  timeout: 10000,         // 10 秒超时
  retryAttempts: 3,       // 重试 3 次
  heartbeatInterval: 30000, // 30 秒心跳
};
```

### 3. 服务器优化

在 `websocket_server.py` 中：

```python
# 音频处理参数
self.chunk_size = 0.5      # 0.5 秒音频块
self.overlap_size = 0.1    # 0.1 秒重叠
```

## 部署建议

### 开发环境

- 使用 Docker Compose 快速部署
- 在模拟器中测试
- 启用详细日志

### 生产环境

- 使用云服务器部署
- 配置负载均衡
- 监控服务器性能
- 配置自动重启

### 网络要求

- 稳定的 Wi-Fi 连接
- 延迟 < 100ms
- 带宽 > 1Mbps
- 防火墙允许端口 8080

## 测试验证

### 单元测试

```bash
# 运行测试
npm test

# 运行特定测试
npm test WebSocketVoiceService.test.ts
```

### 集成测试

1. 启动 FunASR 服务器
2. 运行 React Native 应用
3. 测试语音输入功能
4. 验证实时转录结果

### 压力测试

```typescript
// 测试大量并发连接
for (let i = 0; i < 10; i++) {
  voiceService.onStreamingTranscription(callback);
}
```

## 扩展功能

### 1. 添加音频可视化

```typescript
// 在 VoiceInputScreen 中添加音频波形显示
<WaveformView audioData={audioData} />
```

### 2. 支持多语言

```typescript
// 在 websocket_server.py 中配置多语言模型
self.asr_model = RealTimeASR(
    model='multi-lingual-model',
    lang='zh,en',  # 支持中英文
);
```

### 3. 添加音频预处理

```typescript
// 在 VoiceService 中添加音频降噪
private preprocessAudio(audioBuffer: ArrayBuffer): Float32Array {
    // 实现音频降噪算法
    return processedAudio;
}
```

## 注意事项

### 安全考虑

1. **网络隔离**: 生产环境中使用 VPN 或内网
2. **数据加密**: 考虑使用 WSS (WebSocket Secure)
3. **访问控制**: 实现身份验证和授权
4. **数据隐私**: 音频数据不持久化存储

### 性能考虑

1. **内存管理**: 及时释放音频缓冲区
2. **CPU 使用**: 合理设置音频块大小
3. **网络带宽**: 控制音频数据传输频率
4. **电池优化**: 减少不必要的网络请求

### 兼容性考虑

1. **React Native 版本**: 确保兼容当前 RN 版本
2. **iOS 版本**: 最低支持 iOS 12
3. **Android 版本**: 最低支持 Android 7.0
4. **网络环境**: 支持 Wi-Fi 和蜂窝网络

## 支持和贡献

### 获取帮助

1. 查看本文档的故障排除部分
2. 检查 GitHub Issues
3. 查看 FunASR 官方文档
4. 参与社区讨论

### 贡献代码

1. Fork 项目仓库
2. 创建功能分支
3. 提交代码更改
4. 创建 Pull Request

---

**版本**: v1.0.0
**最后更新**: 2026-01-01
**兼容性**: React Native 0.83+, FunASR latest