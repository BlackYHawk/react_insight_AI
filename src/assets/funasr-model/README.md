# FunASR ONNX Model

This directory contains the quantized FunASR ONNX model for Chinese speech recognition.

## Model Information

- **Model**: FunASR (Fundamental-to-Advanced Speech Recognition)
- **Format**: ONNX (Open Neural Network Exchange)
- **Quantization**: INT8 (50-80% size reduction)
- **Size**: ~30-50MB (quantized)
- **Language**: Chinese (Mandarin)

## Setup Instructions

1. Download the quantized FunASR ONNX model from the official repository:
   - Visit: https://github.com/alibaba-damo-academy/FunASR
   - Navigate to the models section
   - Download the INT8 quantized model suitable for mobile deployment

2. Place the model file(s) in this directory:
   - Primary model: `funasr-quantized-int8.onnx`
   - Additional files: tokenizer, config, etc. (if required)

3. Update your app's configuration to bundle these assets

## Usage

The model is loaded by `VoiceService` in `src/services/VoiceService.ts` at app startup. The model runs on-device using ONNX Runtime Mobile for offline speech recognition.

## Performance Targets

- **Startup Time**: <2 seconds to initialize model
- **Inference Time**: <500ms for 5-second audio clips
- **Accuracy**: >90% for clear Chinese speech
- **Memory Usage**: <100MB peak during inference

## Platform Support

- iOS: arm64-v8a, armeabi-v7a
- Android: arm64-v8a, armeabi-v7a, x86_64

## Notes

- Models are processed in-memory only (not persisted)
- No network connection required for inference
- Supports real-time transcription
- Compatible with ONNX Runtime Mobile 1.16+
