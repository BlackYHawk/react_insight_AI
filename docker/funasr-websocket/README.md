# FunASR WebSocket 服务器部署指南

本指南将帮助您在本机或同一局域网内部署 FunASR WebSocket 服务器，实现实时语音转文本功能。

## 目录

- [功能概述](#功能概述)
- [系统要求](#系统要求)
- [部署方式](#部署方式)
  - [方式一：Docker Compose（推荐）](#方式一-docker-compose推荐)
  - [方式二：Docker Build](#方式二-docker-build)
  - [方式三：直接运行 Python 脚本](#方式三-直接运行-python-脚本)
- [配置说明](#配置说明)
- [网络配置](#网络配置)
- [测试验证](#测试验证)
- [React Native 集成](#react-native-集成)
- [故障排除](#故障排除)
- [性能优化](#性能优化)

## 功能概述

FunASR WebSocket 服务器提供以下功能：

- ✅ 实时语音转文本（中文）
- ✅ WebSocket 长连接
- ✅ PCM 音频流处理
- ✅ 增量转录结果
- ✅ 批量转录结果
- ✅ 连接状态监控
- ✅ 错误处理和重连

## 系统要求

### 硬件要求

- **CPU**: 推荐 4 核以上
- **内存**: 推荐 8GB 以上
- **存储**: 至少 5GB 可用空间
- **网络**: 稳定的网络连接

### 软件要求

- **操作系统**: Linux/macOS/Windows
- **Docker**: 20.10+ （如果使用 Docker 部署）
- **Python**: 3.8+ （如果直接运行）
- **网络**: 确保手机和服务器在同一局域网

## 部署方式

### 方式一：Docker Compose（推荐）

这是最简单的部署方式，一键启动：

```bash
# 1. 进入项目目录
cd docker/funasr-websocket

# 2. 启动服务器
docker-compose up -d

# 3. 查看日志
docker-compose logs -f

# 4. 停止服务器
docker-compose down
```

### 方式二：Docker Build

如果需要自定义配置：

```bash
# 1. 进入项目目录
cd docker/funasr-websocket

# 2. 构建镜像
docker build -t funasr-websocket:latest .

# 3. 运行容器
docker run -d \
  --name funasr-websocket-server \
  -p 8080:8080 \
  -e PYTHONUNBUFFERED=1 \
  funasr-websocket:latest

# 4. 查看日志
docker logs -f funasr-websocket-server

# 5. 停止容器
docker stop funasr-websocket-server
```

### 方式三：直接运行 Python 脚本

如果需要在本地直接运行：

```bash
# 1. 安装 Python 依赖
pip install -r requirements.txt

# 2. 安装 FunASR
pip install funasr

# 3. 运行服务器
python websocket_server.py
```

## 配置说明

### 服务器配置

在 `websocket_server.py` 中可以修改以下配置：

```python
# 监听地址和端口
HOST = '0.0.0.0'  # 监听所有网络接口
PORT = 8080       # WebSocket 端口

# 音频参数
self.sample_rate = 16000      # 采样率
self.channels = 1             # 声道数
self.bits_per_sample = 16     # 位深度

# 转录参数
self.chunk_size = 0.5         # 音频块大小（秒）
self.overlap_size = 0.1       # 重叠大小（秒）
```

### React Native 配置

在 React Native 应用的 `VoiceService.ts` 中：

```typescript
const config: VoiceServiceConfig = {
  enableWebSocket: true,
  websocketUrl: Platform.select({
    ios: 'ws://localhost:8080',        // iOS 模拟器
    android: 'ws://10.0.2.2:8080',    // Android 模拟器
    default: 'ws://192.168.1.100:8080', // 真实设备（替换为实际 IP）
  }),
};
```

## 网络配置

### 1. 获取本机 IP 地址

**Linux/macOS:**
```bash
# 方法一：使用 ifconfig
ifconfig | grep "inet " | grep -v 127.0.0.1

# 方法二：使用 ip 命令
ip addr show | grep "inet "

# 方法三：使用 hostname
hostname -I
```

**Windows:**
```cmd
# 使用 ipconfig
ipconfig

# 或使用 hostname
hostname
```

### 2. 配置防火墙

确保防火墙允许 WebSocket 端口：

**Linux (ufw):**
```bash
sudo ufw allow 8080
```

**Linux (iptables):**
```bash
sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
```

**macOS:**
```bash
# 在系统偏好设置 > 安全性与隐私 > 防火墙中允许 Python
```

**Windows:**
```cmd
# 在 Windows 防火墙中创建新的入站规则
```

### 3. 网络连接测试

使用以下方法测试网络连接：

```bash
# 测试端口是否开放
telnet 192.168.1.100 8080

# 或使用 nc (netcat)
nc -zv 192.168.1.100 8080

# 或使用 curl（如果支持 WebSocket）
curl -i -N -H "Connection: Upgrade" \
     -H "Upgrade: websocket" \
     -H "Sec-WebSocket-Key: SGVsbG8sIHdvcmxkIQ==" \
     -H "Sec-WebSocket-Version: 13" \
     http://192.168.1.100:8080/
```

## 测试验证

### 1. 启动测试

启动服务器后，应该看到类似输出：

```
2024-01-01 12:00:00,123 - __main__ - INFO - Initializing FunASR WebSocket Server on 0.0.0.0:8080
2024-01-01 12:00:01,456 - __main__ - INFO - Loading FunASR model...
2024-01-01 12:00:05,789 - __main__ - INFO - ✅ FunASR model loaded successfully
2024-01-01 12:00:05,790 - __main__ - INFO - 🚀 Starting FunASR WebSocket Server on 0.0.0.0:8080
2024-01-01 12:00:05,791 - __main__ - INFO - 📡 WebSocket URL: ws://0.0.0.0:8080
2024-01-01 12:00:05,792 - __main__ - INFO - ✅ Server is ready and waiting for connections
```

### 2. WebSocket 测试

使用浏览器控制台或 WebSocket 测试工具：

```javascript
// 浏览器控制台测试
const ws = new WebSocket('ws://localhost:8080');

ws.onopen = function(event) {
    console.log('WebSocket connected');
    // 发送音频消息头
    ws.send(JSON.stringify({
        type: 'audio',
        sampleRate: 16000,
        channels: 1
    }));
};

ws.onmessage = function(event) {
    console.log('Received:', event.data);
};

ws.onerror = function(error) {
    console.error('WebSocket error:', error);
};

// 发送二进制音频数据（模拟）
// const audioData = new ArrayBuffer(1024);
// ws.send(audioData);
```

### 3. React Native 测试

在 React Native 应用中测试：

```typescript
import voiceService from './src/services/VoiceService';

// 初始化服务
await voiceService.initialize();

// 检查 WebSocket 是否可用
const isAvailable = voiceService.isWebSocketAvailable();
console.log('WebSocket available:', isAvailable);

// 获取连接状态
const status = voiceService.getWebSocketStatus();
console.log('WebSocket status:', status);
```

## React Native 集成

### 1. 确保 WebSocket 依赖

在 `package.json` 中添加（如果需要）：

```json
{
  "dependencies": {
    "ws": "^8.0.0"
  }
}
```

### 2. 配置网络权限

**Android (android/app/src/main/AndroidManifest.xml):**

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

**iOS (ios/YourApp/Info.plist):**

```xml
<key>NSMicrophoneUsageDescription</key>
<string>This app needs microphone access to record audio for speech recognition.</string>
<key>NSAppTransportSecurity</key>
<dict>
    <key>NSAllowsArbitraryLoads</key>
    <true/>
</dict>
```

### 3. 运行 React Native 应用

```bash
# iOS
npm run ios

# Android
npm run android
```

## 故障排除

### 常见问题

#### 1. 连接被拒绝

**症状:**
```
WebSocket connection failed: connection refused
```

**解决方案:**
- 检查服务器是否运行：`docker ps` 或 `ps aux | grep websocket`
- 检查端口是否正确：`netstat -tulpn | grep 8080`
- 检查防火墙设置
- 检查 IP 地址是否正确

#### 2. 模型加载失败

**症状:**
```
Failed to load FunASR model: ...
```

**解决方案:**
- 确保网络连接正常（模型需要下载）
- 检查磁盘空间是否足够
- 重新运行：`docker-compose down && docker-compose up -d`

#### 3. 音频数据无法处理

**症状:**
```
Audio processing error: ...
```

**解决方案:**
- 检查音频格式是否正确（16kHz, 16-bit, PCM）
- 检查客户端发送的数据格式
- 查看服务器日志获取详细错误信息

#### 4. 性能问题

**症状:**
- 转录延迟过高
- CPU/内存占用过高

**解决方案:**
- 调整 `chunk_size` 和 `overlap_size` 参数
- 使用 GPU 加速（如果有）
- 减少并发连接数

### 日志分析

查看服务器日志：

```bash
# Docker 部署
docker-compose logs -f funasr-websocket

# 直接运行
python websocket_server.py

# 查看最近的错误
docker logs funasr-websocket-server 2>&1 | grep ERROR
```

## 性能优化

### 1. 系统优化

- **CPU**: 使用多核 CPU，提高并发处理能力
- **内存**: 增加内存，减少模型加载时间
- **存储**: 使用 SSD，提高模型加载速度
- **网络**: 使用千兆以太网，减少网络延迟

### 2. 应用优化

- **音频块大小**: 调整 `chunk_size` 平衡延迟和准确性
- **重叠大小**: 适当的重叠可以提高连续性
- **缓存策略**: 缓存常用模型，减少加载时间
- **连接池**: 管理 WebSocket 连接，避免频繁创建/销毁

### 3. 硬件加速

如果服务器有 GPU，可以启用 GPU 加速：

```python
# 在 websocket_server.py 中
self.asr_model = RealTimeASR(
    model='paraformer-zh',
    device='cuda',  # 使用 GPU
    # ... 其他参数
)
```

在 Docker Compose 中启用 GPU：

```yaml
services:
  funasr-websocket:
    deploy:
      resources:
        reservations:
          devices:
            - driver: nvidia
              count: 1
              capabilities: [gpu]
```

## 支持和反馈

如果您在部署过程中遇到问题：

1. 查看本文档的故障排除部分
2. 检查服务器日志获取详细错误信息
3. 确保系统满足最低要求
4. 验证网络配置正确

---

**注意**: 本部署指南基于 FunASR 最新版本，如果遇到兼容性问题，请参考 FunASR 官方文档。