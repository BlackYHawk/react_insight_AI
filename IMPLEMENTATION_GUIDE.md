# React Insight AI - Time Management App Implementation Guide

## 项目概述

React Insight AI 是一个基于 React Native 的智能时间管理应用，集成了语音输入、本地存储和实时转录功能。

## 🚀 主要功能特性

### 核心功能
- ✅ **计划管理** - 创建、编辑、删除时间计划
- ✅ **语音输入** - 支持语音转文本输入计划
- ✅ **本地存储** - SQLite 数据库持久化存储
- ✅ **离线支持** - 完全离线可用
- ✅ **实时转录** - FunASR 模型 + WebSocket 实时语音识别
- ✅ **数据备份** - 支持数据导出和导入
- ✅ **崩溃监控** - 集成腾讯 Bugly 监控

### 技术特性
- ✅ **TypeScript** - 完整类型安全
- ✅ **Redux Toolkit** - 状态管理
- ✅ **Material Design 3** - 现代化 UI 设计
- ✅ **无障碍支持** - 完整的可访问性实现
- ✅ **错误处理** - 完善的错误处理和日志记录
- ✅ **性能优化** - 组件记忆化和性能监控

## 📦 项目结构

```
src/
├── components/          # 可复用组件
│   ├── common/         # 通用组件 (Button, Card, Input 等)
│   ├── forms/         # 表单组件 (TimeRangePicker, TagSelector 等)
│   └── voice/         # 语音相关组件
├── screens/            # 屏幕组件
│   ├── PlanListScreen.tsx     # 计划列表
│   ├── CreatePlanScreen.tsx    # 创建计划
│   ├── EditPlanScreen.tsx      # 编辑计划
│   └── VoiceInputScreen.tsx    # 语音输入
├── services/           # 业务逻辑服务
│   ├── StorageService.ts        # SQLite 数据库服务
│   ├── PlanService.ts          # 计划管理服务
│   ├── VoiceService.ts         # 语音服务
│   ├── DataSeedService.ts      # 数据初始化服务
│   └── BuglyService.ts         # 崩溃监控服务
├── store/              # Redux 状态管理
│   ├── index.ts
│   └── slices/
│       ├── plansSlice.ts       # 计划状态
│       └── voiceSlice.ts       # 语音状态
├── navigation/         # 导航配置
├── theme/              # 主题和样式
├── utils/              # 工具函数
└── types/              # TypeScript 类型定义
```

## 🗄️ 数据库设计

### 表结构

#### plans (计划表)
```sql
CREATE TABLE plans (
  id TEXT PRIMARY KEY,           -- 唯一标识符
  content TEXT NOT NULL,          -- 计划内容
  startTime TEXT NOT NULL,        -- 开始时间 (ISO 8601)
  endTime TEXT NOT NULL,          -- 结束时间 (ISO 8601)
  createdAt TEXT NOT NULL,        -- 创建时间
  updatedAt TEXT NOT NULL,        -- 更新时间
  locationId TEXT,                -- 关联位置ID
  status TEXT NOT NULL DEFAULT 'ACTIVE'  -- 状态 (ACTIVE/COMPLETED/CANCELLED)
);
```

#### tags (标签表)
```sql
CREATE TABLE tags (
  id TEXT PRIMARY KEY,           -- 唯一标识符
  name TEXT NOT NULL UNIQUE,     -- 标签名称
  color TEXT NOT NULL,           -- 标签颜色
  createdAt TEXT NOT NULL        -- 创建时间
);
```

#### locations (位置表)
```sql
CREATE TABLE locations (
  id TEXT PRIMARY KEY,           -- 唯一标识符
  name TEXT NOT NULL,            -- 位置名称
  latitude REAL NOT NULL,        -- 纬度
  longitude REAL NOT NULL,       -- 经度
  address TEXT,                  -- 地址
  createdAt TEXT NOT NULL        -- 创建时间
);
```

#### plan_tags (计划标签关联表)
```sql
CREATE TABLE plan_tags (
  id TEXT PRIMARY KEY,           -- 唯一标识符
  planId TEXT NOT NULL,         -- 计划ID
  tagId TEXT NOT NULL,          -- 标签ID
  createdAt TEXT NOT NULL,      -- 创建时间
  FOREIGN KEY (planId) REFERENCES plans(id),
  FOREIGN KEY (tagId) REFERENCES tags(id),
  UNIQUE(planId, tagId)
);
```

## 🎯 数据初始化

### 示例数据

应用启动时会自动初始化以下示例数据：

#### 位置 (Locations)
1. **Home Office** - 家庭办公地点
2. **Downtown Office** - 市中心办公室
3. **Coffee Shop** - 咖啡厅

#### 标签 (Tags)
1. **Work** (#007AFF) - 工作相关
2. **Personal** (#34C759) - 个人事务
3. **Urgent** (#FF3B30) - 紧急事项
4. **Meeting** (#AF52DE) - 会议
5. **Project** (#FF9500) - 项目相关

#### 计划 (Plans)
1. **Daily Standup Meeting** - 今日 9:00-9:30
2. **React Native App Development** - 今日 10:00-12:00
3. **Client Presentation** - 明日 14:00-15:30
4. **Code Review** - 昨日 16:00-17:00 (已完成)
5. **Coffee Meeting with Team** - 后日 10:30-11:30

## 🔧 技术实现

### 1. 数据持久化

**StorageService** - 核心数据库服务
- SQLite 初始化和连接管理
- 表创建和索引优化
- CRUD 操作实现
- 事务支持
- WAL 模式启用 (Write-Ahead Logging)
- 数据备份和恢复

**PlanService** - 业务逻辑层
- 数据验证
- 错误处理
- 性能日志记录
- 标签和位置管理

### 2. 状态管理

**Redux Store**
- `plans` slice - 管理计划数据
- `voice` slice - 管理语音状态
- 异步操作支持
- 状态持久化

### 3. 语音识别

**VoiceService** - 多模式语音识别
- **ONNX 模式** - 离线使用 FunASR 模型
- **WebSocket 模式** - 实时在线转录
- **自动模式** - 智能切换最佳模式

**FunASR 集成**
- ONNX Runtime Mobile
- 模型路径: `android/app/src/main/assets/models/`
- 支持中文语音识别
- 实时和批量转录

### 4. 崩溃监控

**Bugly 集成**
- Android: MainApplication.kt 初始化
- iOS: AppDelegate.swift 初始化
- TypeScript 服务层
- 自动错误上报
- 用户数据跟踪

## 📱 屏幕功能

### 1. PlanListScreen (计划列表)
- ✅ 计划列表展示
- ✅ 状态筛选 (全部/进行中/已完成/已取消)
- ✅ 时间排序
- ✅ 状态切换 (点击状态标签)
- ✅ 滑动删除
- ✅ 下拉刷新
- ✅ 搜索功能
- ✅ 空状态处理
- ✅ 加载状态

### 2. CreatePlanScreen (创建计划)
- ✅ 文本输入
- ✅ 时间选择器
- ✅ 表单验证
- ✅ 错误提示
- ✅ 语音输入集成
- ✅ 位置选择
- ✅ 标签管理

### 3. EditPlanScreen (编辑计划)
- ✅ 预填充表单
- ✅ 更新计划
- ✅ 删除计划
- ✅ 确认对话框

### 4. VoiceInputScreen (语音输入)
- ✅ 录音功能
- ✅ 实时波形显示
- ✅ 语音转文本
- ✅ 时间范围识别
- ✅ 重录功能
- ✅ 音频质量监控

## 🎨 UI/UX 设计

### 主题系统
```typescript
Colors: {
  primary: '#007AFF',      // 主色调 - 蓝色
  secondary: '#34C759',    // 辅助色 - 绿色
  accent: '#AF52DE',       // 强调色 - 紫色
  background: '#FFFFFF',    // 背景色
  surface: '#F5F5F5',      // 表面色
  text: '#000000',         // 文本色
  error: '#FF3B30',       // 错误色
  warning: '#FF9500',      // 警告色
}
```

### 组件库
- **Button** - 支持多种样式和状态
- **Card** - 卡片容器
- **Input** - 输入框组件
- **LoadingState** - 加载状态指示器
- **OfflineIndicator** - 离线状态指示器
- **ConfirmDialog** - 确认对话框
- **AudioWaveform** - 音频波形显示

## 📊 性能优化

### 1. 组件优化
- React.memo 记忆化
- useCallback 缓存回调
- useMemo 缓存计算结果
- FlatList 虚拟化

### 2. 数据优化
- SQLite 索引优化
- 分页加载
- 数据缓存
- 懒加载

### 3. 内存管理
- 图片压缩
- 音频文件清理
- 组件卸载清理
- 事件监听器清理

## 🔒 安全性

### 1. 数据安全
- SQLite 数据库加密
- 敏感数据脱敏
- 安全的 SQL 查询 (参数化查询)
- 输入验证和清理

### 2. 隐私保护
- 本地存储优先
- 最小权限原则
- 无数据上传 (除非用户同意)
- 用户控制数据导出/删除

## 📝 日志和监控

### 1. 日志系统
- 分层日志 (Error, Warn, Info, Debug)
- 分类标签 (功能模块)
- 性能监控
- 错误堆栈跟踪

### 2. 崩溃监控
- Bugly 自动捕获
- 自定义错误上报
- 用户行为跟踪
- 崩溃分析报告

## 🧪 测试

### 测试类型
- **单元测试** - Jest + React Native Testing Library
- **集成测试** - 组件交互测试
- **E2E 测试** - Detox 端到端测试

### 测试覆盖
- 服务层测试
- 组件测试
- Redux 测试
- 工具函数测试

## 🚀 部署和构建

### Android 构建
```bash
cd android
./gradlew assembleDebug  # Debug 构建
./gradlew assembleRelease  # Release 构建
```

### iOS 构建
```bash
cd ios
pod install
xcodebuild -workspace react_insight_AI.xcworkspace
```

### 依赖管理
- npm/yarn 包管理
- patch-package 补丁管理
- 自动链接 (Autolinking)

## 📈 监控和分析

### 1. 性能监控
- 应用启动时间
- 屏幕切换时间
- 数据库查询性能
- 内存使用情况

### 2. 用户分析
- 用户行为追踪
- 功能使用统计
- 错误率分析
- 用户留存率

## 🔮 未来规划

### 短期目标 (1-2 个月)
- [ ] 推送通知
- [ ] 日历集成
- [ ] 团队协作
- [ ] 云同步
- [ ] 多语言支持

### 中期目标 (3-6 个月)
- [ ] AI 智能计划推荐
- [ ] 语音助手
- [ ] 数据可视化
- [ ] 时间追踪
- [ ] 导出报告

### 长期目标 (6-12 个月)
- [ ] 机器学习优化
- [ ] 跨平台支持
- [ ] 企业版
- [ ] API 开放平台
- [ ] 第三方集成

## 📚 参考资源

### 文档
- [React Native 官方文档](https://reactnative.dev/)
- [TypeScript 文档](https://www.typescriptlang.org/)
- [Redux Toolkit 指南](https://redux-toolkit.js.org/)
- [React Navigation](https://reactnavigation.org/)
- [SQLite React Native](https://github.com/andpor/react-native-sqlite-storage)

### 技术博客
- [React Native 性能优化](https://reactnative.dev/docs/optimizing-performance)
- [React Native 最佳实践](https://reactnative.dev/docs/usernavigationcontent)
- [React Native 调试指南](https://reactnative.dev/docs/debugging)

### 社区
- [React Native 中文网](https://reactnative.cn/)
- [掘金 React Native 专栏](https://juejin.cn/tag/React-Native)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/react-native)

## 📄 许可证

MIT License

## 👥 贡献者

感谢所有为这个项目做出贡献的开发者！

---

**注意**: 本项目正在积极开发中，功能和 API 可能会发生变化。建议在生产环境使用前进行充分测试。
