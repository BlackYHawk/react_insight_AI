/**
 * Material Design 3 Icons Component
 * 使用 react-native-vector-icons 实现
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from './index';

// Icon 配置类型
interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

/**
 * MD3 图标名称映射
 * 可以使用 @expo/vector-icons 或 react-native-vector-icons
 */
export const IconNames = {
  // Navigation
  home: 'home',
  homeOutline: 'home-outline',
  back: 'arrow-back',
  forward: 'arrow-forward',
  menu: 'menu',
  close: 'close',
  more: 'more-vert',

  // Actions
  add: 'add',
  edit: 'edit',
  delete: 'delete',
  search: 'search',
  filter: 'filter-list',
  sort: 'sort',
  share: 'share',
  save: 'save',

  // Voice & Audio
  mic: 'mic',
  micOff: 'mic-off',
  micNone: 'mic-none',
  stop: 'stop',
  play: 'play-arrow',
  pause: 'pause',
  waveform: 'graphic-eq',

  // Status
  check: 'check',
  checkCircle: 'check-circle',
  checkCircleOutline: 'check-circle-outline',
  cancel: 'cancel',
  error: 'error',
  warning: 'warning',
  info: 'info',

  // Time & Calendar
  schedule: 'schedule',
  event: 'event',
  today: 'today',
  dateRange: 'date-range',
  alarm: 'alarm',

  // Content
  label: 'label',
  labelOutline: 'label-outline',
  tag: 'local-offer',
  notes: 'notes',
  description: 'description',

  // Lists & View
  list: 'list',
  viewList: 'view-list',
  viewModule: 'view-module',
  viewAgenda: 'view-agenda',

  // Settings
  settings: 'settings',
  tune: 'tune',
  language: 'language',
  notifications: 'notifications',
  notificationsOff: 'notifications-off',

  // Misc
  refresh: 'refresh',
  sync: 'sync',
  cloud: 'cloud',
  cloudOff: 'cloud-off',
  offline: 'signal-wifi-off',
} as const;

/**
 * 常用图标尺寸
 */
export const IconSizes = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
  xxl: 48,
} as const;

/**
 * 图标颜色预设
 */
export const IconColors = {
  primary: Colors.primary.main,
  secondary: Colors.text.secondary,
  disabled: Colors.text.disabled,
  inverse: Colors.text.inverse,
  error: Colors.error,
  success: Colors.success,
  warning: Colors.warning,
} as const;

/**
 * Placeholder Icon Component
 * 在没有安装 vector-icons 时使用的占位符
 * 实际项目中替换为真实的 Icon 组件
 */
export const PlaceholderIcon: React.FC<IconProps> = ({
  size = 24,
  color = Colors.text.primary,
}) => (
  <View
    style={[
      styles.placeholder,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: 0.3,
      },
    ]}
  />
);

const styles = StyleSheet.create({
  placeholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

/**
 * 使用示例 (需安装 react-native-vector-icons):
 *
 * import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
 * import { IconNames, IconSizes, IconColors } from './icons';
 *
 * <MaterialIcons
 *   name={IconNames.mic}
 *   size={IconSizes.lg}
 *   color={IconColors.primary}
 * />
 */
