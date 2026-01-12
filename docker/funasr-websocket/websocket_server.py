#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
FunASR WebSocket Server
提供 WebSocket 接口接收 PCM 音频流并实时返回转录文本

Features:
- 支持 PCM 音频流输入
- 实时转录文本输出
- WebSocket 长连接
- 中文语音识别支持
"""

import asyncio
import json
import logging
import numpy as np
import websockets
import struct
from datetime import datetime
from typing import Optional, Dict, Any

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# 导入 FunASR 相关模块
try:
    import funasr
    from funasr.runtime.python.api import RealTimeASR
    from funasr.runtime.python.api.utils.tools import read_wav
except ImportError as e:
    logger.error(f"Failed to import FunASR modules: {e}")
    logger.error("Please install FunASR: pip install funasr")
    exit(1)


class FunASRWebSocketServer:
    """FunASR WebSocket 服务器"""

    def __init__(self, host='0.0.0.0', port=8080):
        self.host = host
        self.port = port
        self.asr_model = None
        self.clients = set()
        self.audio_buffer = {}

        # 音频参数
        self.sample_rate = 16000
        self.channels = 1
        self.bits_per_sample = 16

        # 转录参数
        self.chunk_size = 0.5  # 0.5秒音频块
        self.overlap_size = 0.1  # 0.1秒重叠

        logger.info(f"Initializing FunASR WebSocket Server on {host}:{port}")

    async def initialize_asr(self):
        """初始化 ASR 模型"""
        try:
            logger.info("Loading FunASR model...")

            # 使用默认的中文 ASR 模型
            # 您可以根据需要修改模型路径和配置
            self.asr_model = RealTimeASR(
                model='paraformer-zh',
                model_revision='v2.0.4',
                device='cpu',  # 或 'cuda' 如果有 GPU
                enable_itn=True,  # 启用逆文本规范化
                lang='zh',  # 中文
                use_itn=True,
            )

            logger.info("✅ FunASR model loaded successfully")

        except Exception as e:
            logger.error(f"❌ Failed to load FunASR model: {e}")
            raise

    async def register_client(self, websocket):
        """注册新客户端"""
        self.clients.add(websocket)
        client_id = id(websocket)
        self.audio_buffer[client_id] = []
        logger.info(f"Client {client_id} connected. Total clients: {len(self.clients)}")

    async def unregister_client(self, websocket):
        """注销客户端"""
        self.clients.discard(websocket)
        client_id = id(websocket)
        if client_id in self.audio_buffer:
            del self.audio_buffer[client_id]
        logger.info(f"Client {client_id} disconnected. Total clients: {len(self.clients)}")

    async def handle_audio_data(self, websocket, audio_data: bytes, sample_rate: int, channels: int):
        """处理接收到的音频数据"""
        client_id = id(websocket)

        try:
            # 将二进制数据转换为 numpy 数组
            # 假设是 16 位 PCM 格式
            audio_array = np.frombuffer(audio_data, dtype=np.int16)

            # 转换为浮点数格式 [-1, 1]
            audio_array = audio_array.astype(np.float32) / 32768.0

            # 如果是多声道，转换为单声道
            if channels > 1:
                audio_array = audio_array.reshape(-1, channels)
                audio_array = np.mean(audio_array, axis=1)

            # 存储到缓冲区
            self.audio_buffer[client_id].append(audio_array)

            # 检查是否需要进行转录（累积一定时间后）
            total_samples = sum(len(chunk) for chunk in self.audio_buffer[client_id])
            if total_samples >= self.sample_rate * self.chunk_size:
                await self.process_audio_chunk(websocket, client_id)

        except Exception as e:
            logger.error(f"Error processing audio data: {e}")
            await self.send_error(websocket, f"Audio processing error: {e}")

    async def process_audio_chunk(self, websocket, client_id):
        """处理音频块并进行转录"""
        try:
            # 合并音频数据
            audio_data = np.concatenate(self.audio_buffer[client_id])

            # 清理缓冲区，保留重叠部分
            overlap_samples = int(self.sample_rate * self.overlap_size)
            if len(self.audio_buffer[client_id]) > 1:
                # 保留最后 overlap_samples 个样本
                self.audio_buffer[client_id] = [
                    audio_data[-overlap_samples:]
                ]
            else:
                self.audio_buffer[client_id] = []

            # 进行转录
            if len(audio_data) > 0:
                result = self.asr_model.generate(input=audio_data, sample_rate=self.sample_rate)

                if result and len(result) > 0:
                    text = result[0]['text']
                    confidence = result[0].get('confidence', 0.0)

                    # 发送转录结果
                    await self.send_transcription(websocket, text, confidence)

        except Exception as e:
            logger.error(f"Error in ASR processing: {e}")
            await self.send_error(websocket, f"ASR processing error: {e}")

    async def send_transcription(self, websocket, text: str, confidence: float, is_final: bool = True):
        """发送转录结果到客户端"""
        try:
            message = {
                'type': 'transcription',
                'text': text.strip(),
                'isFinal': is_final,
                'confidence': confidence,
                'timestamp': int(datetime.now().timestamp() * 1000)
            }

            await websocket.send(json.dumps(message, ensure_ascii=False))
            logger.info(f"Sent transcription: '{text}' (confidence: {confidence:.2f})")

        except Exception as e:
            logger.error(f"Failed to send transcription: {e}")

    async def send_error(self, websocket, error_message: str):
        """发送错误消息到客户端"""
        try:
            message = {
                'type': 'error',
                'message': error_message,
                'timestamp': int(datetime.now().timestamp() * 1000)
            }

            await websocket.send(json.dumps(message, ensure_ascii=False))
            logger.error(f"Sent error: {error_message}")

        except Exception as e:
            logger.error(f"Failed to send error message: {e}")

    async def handle_client(self, websocket, path):
        """处理客户端连接"""
        await self.register_client(websocket)

        try:
            async for message in websocket:
                try:
                    # 尝试解析 JSON 消息头
                    try:
                        header = json.loads(message)
                        message_type = header.get('type')

                        if message_type == 'ping':
                            # 心跳消息
                            await websocket.send(json.dumps({
                                'type': 'pong',
                                'timestamp': int(datetime.now().timestamp() * 1000)
                            }))
                            continue

                        elif message_type == 'audio':
                            # 音频消息头
                            sample_rate = header.get('sampleRate', 16000)
                            channels = header.get('channels', 1)
                            timestamp = header.get('timestamp', 0)

                            logger.debug(f"Received audio header: sample_rate={sample_rate}, channels={channels}")

                        elif message_type == 'audio_end':
                            # 音频结束信号
                            logger.info("Received audio end signal")
                            # 可以在这里处理最终转录结果

                    except json.JSONDecodeError:
                        # 如果不是 JSON，可能是二进制音频数据
                        message_type = 'binary'

                    # 如果是二进制数据或音频数据块
                    if message_type in ['binary', 'audio_data'] or isinstance(message, bytes):
                        audio_data = message if isinstance(message, bytes) else message
                        sample_rate = header.get('sampleRate', 16000)
                        channels = header.get('channels', 1)

                        await self.handle_audio_data(websocket, audio_data, sample_rate, channels)

                except Exception as e:
                    logger.error(f"Error handling message: {e}")
                    await self.send_error(websocket, f"Message handling error: {e}")

        except websockets.exceptions.ConnectionClosed:
            logger.info("Client connection closed")
        except Exception as e:
            logger.error(f"Client error: {e}")
        finally:
            await self.unregister_client(websocket)

    async def start_server(self):
        """启动 WebSocket 服务器"""
        try:
            # 初始化 ASR 模型
            await self.initialize_asr()

            # 启动 WebSocket 服务器
            logger.info(f"🚀 Starting FunASR WebSocket Server on {self.host}:{self.port}")
            logger.info(f"📡 WebSocket URL: ws://{self.host}:{self.port}")

            async with websockets.serve(self.handle_client, self.host, self.port):
                logger.info("✅ Server is ready and waiting for connections")
                await asyncio.Future()  # 永远运行

        except Exception as e:
            logger.error(f"❌ Server failed to start: {e}")
            raise


def main():
    """主函数"""
    # 服务器配置
    HOST = '0.0.0.0'  # 监听所有网络接口
    PORT = 8080       # WebSocket 端口

    # 创建并启动服务器
    server = FunASRWebSocketServer(host=HOST, port=PORT)

    try:
        # 运行服务器
        asyncio.run(server.start_server())
    except KeyboardInterrupt:
        logger.info("🛑 Server stopped by user")
    except Exception as e:
        logger.error(f"❌ Server error: {e}")
        exit(1)


if __name__ == '__main__':
    main()