# FunASR WebSocket Server Dockerfile
# 基于 FunASR 官方镜像构建，支持 WebSocket 实时语音识别

FROM funasr/funasr:latest

# 设置工作目录
WORKDIR /workspace

# 安装必要的 Python 包
RUN pip install websockets numpy soundfile librosa

# 复制 WebSocket 服务器脚本
COPY websocket_server.py .
COPY requirements.txt .

# 安装依赖
RUN pip install -r requirements.txt

# 暴露 WebSocket 端口
EXPOSE 8080

# 启动命令
CMD ["python", "websocket_server.py"]