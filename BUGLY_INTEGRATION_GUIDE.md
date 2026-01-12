# Bugly Crash Monitoring Integration Guide

## 📋 概述

本文档详细说明了如何在 React Native 项目中集成腾讯Bugly崩溃监控SDK。Bugly提供了强大的崩溃监控、错误追踪和性能分析功能。

## ✅ 已完成的集成

### Android 平台

1. **依赖配置** (`android/app/build.gradle`)
   - ✅ 添加了Bugly SDK依赖
   - ✅ 配置了manifestPlaceholders

2. **清单文件** (`android/app/src/main/AndroidManifest.xml`)
   - ✅ 添加了Bugly Meta配置

3. **原生模块** (`android/app/src/main/java/com/react_insight_ai/`)
   - ✅ `MainApplication.kt` - 初始化Bugly
   - ✅ `BuglyModule.kt` - 原生模块实现
   - ✅ `BuglyPackage.kt` - 包注册

### iOS 平台

1. **配置文件** (`ios/react_insight_AI/Info.plist`)
   - ✅ 添加了Bugly配置项

2. **原生模块** (`ios/react_insight_AI/`)
   - ✅ `BuglyModule.h` - 头文件
   - ✅ `BuglyModule.m` - 实现文件
   - ✅ `AppDelegate.swift` - 初始化Bugly

3. **Podfile** (`ios/Podfile`)
   - ✅ 添加了Bugly SDK依赖

### TypeScript 服务层

1. **BuglyService** (`src/services/BuglyService.ts`)
   - ✅ 统一的TypeScript接口
   - ✅ 支持Android和iOS平台
   - ✅ 异常上报和用户信息设置

2. **错误处理集成** (`src/utils/errorHandler.ts`)
   - ✅ 自动将高严重性错误上报到Bugly

3. **应用初始化** (`App.tsx`)
   - ✅ 应用启动时初始化Bugly

4. **测试文件** (`src/tests/bugly.test.ts`)
   - ✅ Bugly功能测试用例

## 🚀 后续步骤

### 第一步：获取Bugly账号和应用配置

1. **注册Bugly账号**
   - 访问 [Bugly官网](https://bugly.qq.com/)
   - 完成账号注册和实名认证

2. **创建应用**
   - 在Bugly控制台创建Android应用
   - 在Bugly控制台创建iOS应用
   - 记录App ID和App Key

3. **更新配置**

   **Android配置** (`android/app/build.gradle`):
   ```gradle
   manifestPlaceholders = [
       BUGLY_APP_ID: "你的真实App ID", // 替换为Bugly分配的App ID
       BUGLY_APP_KEY: "", // iOS使用，Android可为空
       BUGLY_CHANNEL: "bugly_channel",
       BUGLY_VERSION_NAME: "1.0",
       BUGLY_VERSION_CODE: "1"
   ]
   ```

   **Android初始化** (`android/app/src/main/java/com/react_insight_ai/MainApplication.kt`):
   ```kotlin
   Bugly.init(this, "你的真实App ID", true)
   ```

   **iOS配置** (`ios/react_insight_AI/Info.plist`):
   ```xml
   <key>BUGLY_APP_ID</key>
   <string>你的真实App ID</string>
   <key>BUGLY_APP_KEY</key>
   <string>你的真实App Key</string>
   ```

   **iOS初始化** (`ios/react_insight_AI/AppDelegate.swift`):
   ```swift
   Bugly.start(withAppId: "你的真实App ID", config: BuglyConfig.config { config in
     config.debugMode = true
     config.blockDetectEnableOverlap = false
   })
   ```

   **App.tsx** (`App.tsx`):
   ```typescript
   buglyService.init({
     appId: '你的真实App ID', // 替换为Bugly分配的App ID
     versionName: '1.0.0',
     versionCode: '1',
     channel: 'production',
     debugMode: __DEV__,
   });
   ```

### 第二步：安装iOS依赖

```bash
cd ios
pod install
cd ..
```

### 第三步：编译项目

```bash
# Android
npm run android

# iOS
npm run ios
```

### 第四步：测试Bugly集成

**方法1：运行测试**
```bash
npm test -- src/tests/bugly.test.ts
```

**方法2：在代码中触发测试异常**
```typescript
import buglyService from './src/services/BuglyService';

// 触发测试异常
await buglyService.testException();

// 上报自定义错误
const error = new Error('Test error');
await buglyService.reportJSError(error, 'Test context');
```

## 📖 使用指南

### 1. 设置用户信息

```typescript
import { setBuglyUserId, setBuglyUserData } from './src/services/BuglyService';

// 设置用户ID
await setBuglyUserId('user123');

// 设置用户自定义数据
await setBuglyUserData('environment', 'production');
await setBuglyUserData('user_type', 'premium');
```

### 2. 设置标签

```typescript
import buglyService from './src/services/BuglyService';

// 设置标签，用于分类错误
await buglyService.setTag(1001);
```

### 3. 手动上报异常

```typescript
import buglyService from './src/services/BuglyService';

// 上报JavaScript错误
try {
  // 一些可能出错的代码
  throw new Error('Something went wrong');
} catch (error) {
  await buglyService.reportJSError(error, 'User registration');
}

// 上报Promise拒绝
Promise.reject({ code: 'API_ERROR', message: 'Network failed' })
  .catch(async (reason) => {
    await buglyService.reportPromiseRejection(reason, 'API call');
  });
```

### 4. 自动错误上报

错误处理已经集成到 `errorHandler.ts` 中：

```typescript
import errorHandler from './src/utils/errorHandler';

// 高严重性错误会自动上报到Bugly
errorHandler.logError(new Error('Critical error'), 'Database connection', 'critical');
```

## 🔧 配置选项

### BuglyService 配置

```typescript
interface BuglyConfig {
  appId: string;          // Bugly App ID
  appKey?: string;         // iOS App Key (可选)
  channel?: string;       // 渠道标识
  versionName?: string;   // 版本名称
  versionCode?: string;   // 版本号
  debugMode?: boolean;    // 调试模式
}
```

### 错误严重性级别

```typescript
type Severity = 'low' | 'medium' | 'high' | 'critical';

// 只有 'high' 和 'critical' 错误会自动上报到Bugly
errorHandler.logError(error, context, 'high');
```

## 📊 查看崩溃报告

1. 登录 [Bugly控制台](https://bugly.qq.com/)
2. 选择你的应用
3. 查看以下模块：
   - **崩溃分析** - 查看崩溃统计和趋势
   - **异常分析** - 查看自定义异常
   - **用户行为** - 查看用户操作路径
   - **设备信息** - 查看崩溃设备的详细信息

## ⚠️ 注意事项

### Android注意事项

1. **权限**
   - Bugly不需要额外权限，使用已有的INTERNET权限

2. **ProGuard混淆**
   - 如果开启了代码混淆，需要添加以下规则：
   ```
   -keep class com.tencent.bugly.** { *; }
   -keep public class * extends android.app.Activity
   ```

3. **多进程支持**
   - Bugly支持多进程应用，无需特殊配置

### iOS注意事项

1. **App Transport Security**
   - Bugly需要网络访问，确保配置了ATS或添加了异常域名

2. **符号表上传**
   - 为获得更好的崩溃分析，建议上传符号表
   - 在发布时配置符号表上传脚本

### 通用注意事项

1. **调试模式**
   - 生产环境请关闭调试模式 (`debugMode: false`)
   - 调试模式会产生额外的日志和测试数据

2. **App ID和App Key**
   - 每个平台需要独立的App ID
   - iOS需要App Key，Android可以为空

3. **数据隐私**
   - Bugly会上报崩溃信息和使用数据
   - 确保符合相关隐私政策和法规要求

## 🐛 故障排除

### 常见问题

1. **Android: Native module not found**
   - 确保已清理并重新构建项目
   ```bash
   cd android
   ./gradlew clean
   cd ..
   npm run android
   ```

2. **iOS: Pod not found**
   - 确保Podfile已正确更新
   ```bash
   cd ios
   pod repo update
   pod install
   cd ..
   ```

3. **崩溃报告未显示**
   - 检查App ID是否正确
   - 确保设备已连接网络
   - 等待几分钟让数据上传

4. **测试异常不工作**
   - 确保测试异常在调试模式下运行
   - 检查原生模块是否正确注册

## 📚 更多资源

- [Bugly官方文档](https://bugly.qq.com/docs/)
- [Bugly React Native集成指南](https://bugly.qq.com/docs/user-guide/script/other/react-native_ios_android)
- [Bugly控制台](https://bugly.qq.com/)

## 📝 更新日志

- **2026-01-07**: 完成初始集成，包括Android和iOS原生模块、TypeScript服务层、错误处理集成和测试用例
