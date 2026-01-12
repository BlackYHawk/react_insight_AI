# React Insight AI - Quick Start Guide

## 🚀 快速开始

### 环境要求
- Node.js >= 20
- npm 或 yarn
- Android Studio (Android 开发)
- Xcode (iOS 开发，仅 macOS)
- Java Development Kit (JDK) 17

### 安装依赖

```bash
# 使用 npm
npm install

# 或使用 yarn
yarn install
```

### 配置 npm 镜像 (国内用户)

```bash
# 使用 nrm 管理镜像源
nrm use taobao
```

### Android 开发

#### 1. 启动模拟器
```bash
# 启动 Android Studio 模拟器
# 或使用命令行
emulator -avd <你的模拟器名称>
```

#### 2. 安装应用
```bash
# 启动 Metro 打包服务器
npm start

# 在新终端窗口中运行
npm run android
```

#### 3. 直接构建 APK
```bash
cd android
./gradlew assembleDebug
```

APK 位置: `android/app/build/outputs/apk/debug/app-debug.apk`

### iOS 开发

#### 1. 安装依赖
```bash
cd ios
pod install
cd ..
```

#### 2. 运行应用
```bash
npm start
npm run ios
```

## 📱 应用功能

### 1. 查看计划列表
- 打开应用即可看到示例数据
- 包含今日、明日、昨日的计划
- 不同状态的计划 (进行中/已完成/已取消)

### 2. 创建新计划
1. 点击右上角 "+" 按钮
2. 输入计划内容
3. 选择开始和结束时间
4. 点击 "保存"

### 3. 语音输入计划
1. 点击 "🎤" 按钮进入语音输入
2. 说出你的计划
3. 应用会自动转换为文本
4. 调整时间后保存

### 4. 编辑计划
1. 点击任意计划进入详情
2. 点击 "编辑" 按钮
3. 修改内容或时间
4. 点击 "保存"

### 5. 状态管理
- 点击计划卡片上的状态标签
- 在 ACTIVE/COMPLETED/CANCELLED 之间切换
- 状态会自动保存到数据库

## 🗄️ 数据库说明

### 数据存储位置
- **Android**: `/data/data/com.react_insight_ai/databases/TimeManager.db`
- **iOS**: 应用沙盒 Documents 目录

### 查看数据库
使用 SQLite 查看工具:

```bash
# Android (需要 root 权限)
adb shell
su
sqlite3 /data/data/com.react_insight_ai/databases/TimeManager.db

# iOS (使用 Xcode Devices)
# 通过 Xcode -> Window -> Devices and Simulators -> 下载应用数据
```

### 数据库表结构

```sql
-- 查看所有表
.tables

-- 查看计划表结构
.schema plans

-- 查看所有计划
SELECT * FROM plans;

-- 查看所有标签
SELECT * FROM tags;

-- 查看所有位置
SELECT * FROM locations;
```

## 🔧 开发调试

### 开启开发者菜单
- **Android**: 摇晃设备或 `adb shell input keyevent 82`
- **iOS**: 摇晃设备或 Cmd+D

### Metro 调试
```bash
# 重置缓存
npm start -- --reset-cache

# 查看调试信息
npm start -- --verbose
```

### 日志查看

#### Android 日志
```bash
# 查看 React Native 日志
adb logcat -s ReactNativeJS

# 查看原生日志
adb logcat | grep -E "(react-insight|ReactNativeJS)"
```

#### iOS 日志
```bash
# 在 Xcode 控制台查看
# 或使用
tail -f ~/Library/Logs/CoreSimulator/<模拟器ID>/system.log
```

### Redux DevTools

1. 安装浏览器扩展
   - [Redux DevTools Extension](https://github.com/reduxjs/redux-devtools)

2. 应用中启用
```javascript
// 在 App.tsx 中
if (__DEV__) {
  console.log('Redux DevTools available at http://localhost:8081/debugger-ui');
}
```

3. 浏览器访问
```
http://localhost:8081/debugger-ui
```

## 🐛 常见问题

### Q: Android 构建失败
**A**: 清理并重新构建
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### Q: iOS 构建失败
**A**: 重新安装依赖
```bash
cd ios
pod install --repo-update
cd ..
npm run ios
```

### Q: Metro 服务器无法启动
**A**: 重置缓存
```bash
npm start -- --reset-cache
```

### Q: 数据库初始化失败
**A**: 检查权限和路径
```bash
# Android 检查权限
adb shell pm grant com.react_insight_ai android.permission.WRITE_EXTERNAL_STORAGE

# 检查数据库文件
adb shell ls -la /data/data/com.react_insight_ai/databases/
```

### Q: 语音功能不工作
**A**: 检查麦克风权限
- Android: 设置 -> 应用 -> 权限管理 -> 麦克风
- iOS: 设置 -> 隐私 -> 麦克风

## 📦 构建发布

### Android Release 构建
```bash
cd android
./gradlew assembleRelease
```

APK 位置: `android/app/build/outputs/apk/release/app-release.apk`

### 生成签名密钥
```bash
keytool -genkeypair -v -keystore my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

### iOS Archive
```bash
# 使用 Xcode
# Product -> Archive
```

## 🔍 代码检查

### ESLint
```bash
npm run lint
```

### TypeScript 类型检查
```bash
npx tsc --noEmit
```

### 测试
```bash
# 运行所有测试
npm test

# 运行特定测试
npm test -- --testPathPatterns=bugly.test.ts
```

## 📚 更多资源

- [React Native 官方文档](https://reactnative.dev/)
- [项目实现指南](./IMPLEMENTATION_GUIDE.md)
- [Bugly 集成指南](./BUGLY_INTEGRATION_GUIDE.md)
- [项目改进记录](./PROJECT_IMPROVEMENTS.md)

## 💡 开发提示

### 1. 添加新功能
1. 在 `types/index.ts` 中定义类型
2. 在 `services/` 中添加业务逻辑
3. 在 `screens/` 中创建 UI 组件
4. 在 `store/slices/` 中添加状态管理
5. 添加单元测试

### 2. 修改数据库
1. 修改 `StorageService.ts` 中的表创建逻辑
2. 添加数据迁移代码
3. 更新类型定义
4. 添加向后兼容性

### 3. 调试技巧
- 使用 `console.log()` 输出调试信息
- 使用 React Native Debugger 调试 Redux 状态
- 使用 Flipper 调试网络请求
- 使用 Android Studio Profiler 分析性能

## 🎯 下一步

开始探索代码:
1. 查看 `App.tsx` 了解应用初始化
2. 查看 `src/services/` 了解业务逻辑
3. 查看 `src/screens/` 了解 UI 实现
4. 查看 `src/store/` 了解状态管理

Happy Coding! 🚀
