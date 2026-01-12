/**
 * Material Design 3 Theme System
 * 蓝色系简约主题 - AI Time Management App
 */

import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ============================================
// 🎨 COLOR SYSTEM - Material Design 3 Blue
// ============================================
export const Colors = {
  // Primary - 主色调蓝
  primary: {
    main: '#1976D2',      // Primary Blue
    light: '#42A5F5',     // Light Blue
    dark: '#0D47A1',      // Dark Blue
    container: '#E3F2FD', // Primary Container
    onContainer: '#0D47A1',
  },

  // Secondary - 辅助色
  secondary: {
    main: '#455A64',      // Blue Grey
    light: '#78909C',
    dark: '#263238',
    container: '#ECEFF1',
    onContainer: '#263238',
  },

  // Tertiary - 强调色
  tertiary: {
    main: '#00897B',      // Teal
    light: '#4DB6AC',
    dark: '#00695C',
    container: '#E0F2F1',
    onContainer: '#00695C',
  },

  // Surface & Background
  surface: {
    default: '#FFFFFF',
    variant: '#F5F5F5',
    elevated: '#FAFAFA',
    dim: '#E0E0E0',
  },

  background: {
    default: '#FAFAFA',
    paper: '#FFFFFF',
  },

  // Status Colors
  status: {
    active: '#1976D2',
    completed: '#4CAF50',
    cancelled: '#9E9E9E',
    pending: '#FF9800',
  },

  // Semantic Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',

  // Text Colors
  text: {
    primary: '#212121',
    secondary: '#757575',
    disabled: '#BDBDBD',
    hint: '#9E9E9E',
    inverse: '#FFFFFF',
  },

  // Border & Divider
  border: {
    default: '#E0E0E0',
    light: '#EEEEEE',
    focus: '#1976D2',
  },

  // Overlay
  overlay: {
    light: 'rgba(255, 255, 255, 0.8)',
    dark: 'rgba(0, 0, 0, 0.5)',
  },
} as const;

// ============================================
// 📝 TYPOGRAPHY - Material Design 3
// ============================================
export const Typography = {
  // Display
  displayLarge: {
    fontSize: 57,
    fontWeight: '400' as const,
    lineHeight: 64,
    letterSpacing: -0.25,
  },
  displayMedium: {
    fontSize: 45,
    fontWeight: '400' as const,
    lineHeight: 52,
    letterSpacing: 0,
  },
  displaySmall: {
    fontSize: 36,
    fontWeight: '400' as const,
    lineHeight: 44,
    letterSpacing: 0,
  },

  // Headline
  headlineLarge: {
    fontSize: 32,
    fontWeight: '600' as const,
    lineHeight: 40,
    letterSpacing: 0,
  },
  headlineMedium: {
    fontSize: 28,
    fontWeight: '600' as const,
    lineHeight: 36,
    letterSpacing: 0,
  },
  headlineSmall: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
    letterSpacing: 0,
  },

  // Title
  titleLarge: {
    fontSize: 22,
    fontWeight: '500' as const,
    lineHeight: 28,
    letterSpacing: 0,
  },
  titleMedium: {
    fontSize: 16,
    fontWeight: '500' as const,
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  titleSmall: {
    fontSize: 14,
    fontWeight: '500' as const,
    lineHeight: 20,
    letterSpacing: 0.1,
  },

  // Body
  bodyLarge: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
    letterSpacing: 0.5,
  },
  bodyMedium: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
    letterSpacing: 0.25,
  },
  bodySmall: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
    letterSpacing: 0.4,
  },

  // Label
  labelLarge: {
    fontSize: 14,
    fontWeight: '500' as const,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  labelMedium: {
    fontSize: 12,
    fontWeight: '500' as const,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
  labelSmall: {
    fontSize: 11,
    fontWeight: '500' as const,
    lineHeight: 16,
    letterSpacing: 0.5,
  },
} as const;

// ============================================
// 📐 SPACING - 4pt Grid System
// ============================================
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

// ============================================
// 🔲 BORDER RADIUS - Material Design 3
// ============================================
export const BorderRadius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 28,
  full: 9999,
} as const;

// ============================================
// 🌫️ ELEVATION / SHADOWS
// ============================================
export const Elevation = {
  level0: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  level1: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  level2: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  level3: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  level4: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 6,
  },
  level5: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

// ============================================
// 🎯 COMPONENT STYLES
// ============================================
export const ComponentStyles = StyleSheet.create({
  // ========== CARDS ==========
  card: {
    backgroundColor: Colors.surface.default,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    ...Elevation.level1,
  },
  cardElevated: {
    backgroundColor: Colors.surface.default,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    ...Elevation.level2,
  },
  cardOutlined: {
    backgroundColor: Colors.surface.default,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },

  // ========== BUTTONS ==========
  buttonFilled: {
    backgroundColor: Colors.primary.main,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    minHeight: 40,
  },
  buttonFilledText: {
    color: Colors.text.inverse,
    ...Typography.labelLarge,
  },
  buttonOutlined: {
    backgroundColor: 'transparent',
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.primary.main,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    minHeight: 40,
  },
  buttonOutlinedText: {
    color: Colors.primary.main,
    ...Typography.labelLarge,
  },
  buttonText: {
    backgroundColor: 'transparent',
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  buttonTextLabel: {
    color: Colors.primary.main,
    ...Typography.labelLarge,
  },
  buttonTonal: {
    backgroundColor: Colors.primary.container,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    minHeight: 40,
  },
  buttonTonalText: {
    color: Colors.primary.onContainer,
    ...Typography.labelLarge,
  },

  // ========== FAB ==========
  fab: {
    position: 'absolute' as const,
    right: Spacing.md,
    bottom: Spacing.md,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary.container,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...Elevation.level3,
  },
  fabSmall: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary.container,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...Elevation.level2,
  },
  fabLarge: {
    width: 96,
    height: 96,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primary.container,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...Elevation.level3,
  },
  fabExtended: {
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary.container,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: Spacing.md,
    ...Elevation.level3,
  },

  // ========== CHIPS ==========
  chip: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.surface.variant,
  },
  chipSelected: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primary.container,
  },
  chipText: {
    ...Typography.labelMedium,
    color: Colors.text.primary,
  },
  chipSelectedText: {
    ...Typography.labelMedium,
    color: Colors.primary.onContainer,
  },

  // ========== STATUS CHIPS ==========
  statusActive: {
    backgroundColor: '#E3F2FD',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
  },
  statusActiveText: {
    color: Colors.status.active,
    ...Typography.labelSmall,
  },
  statusCompleted: {
    backgroundColor: '#E8F5E9',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
  },
  statusCompletedText: {
    color: Colors.status.completed,
    ...Typography.labelSmall,
  },
  statusCancelled: {
    backgroundColor: '#FAFAFA',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: BorderRadius.full,
  },
  statusCancelledText: {
    color: Colors.status.cancelled,
    ...Typography.labelSmall,
  },

  // ========== INPUT FIELDS ==========
  inputOutlined: {
    borderWidth: 1,
    borderColor: Colors.border.default,
    borderRadius: BorderRadius.xs,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface.default,
    ...Typography.bodyLarge,
    color: Colors.text.primary,
  },
  inputFilled: {
    backgroundColor: Colors.surface.variant,
    borderRadius: BorderRadius.xs,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.default,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    ...Typography.bodyLarge,
    color: Colors.text.primary,
  },
  inputLabel: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
    marginBottom: Spacing.xs,
  },
  inputFocused: {
    borderColor: Colors.primary.main,
    borderWidth: 2,
  },

  // ========== SEARCH BAR ==========
  searchBar: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: Colors.surface.variant,
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    ...Elevation.level1,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyLarge,
    color: Colors.text.primary,
    marginLeft: Spacing.sm,
  },

  // ========== LISTS ==========
  listItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface.default,
  },
  listItemContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  listItemTitle: {
    ...Typography.bodyLarge,
    color: Colors.text.primary,
  },
  listItemSubtitle: {
    ...Typography.bodyMedium,
    color: Colors.text.secondary,
    marginTop: 2,
  },
  listDivider: {
    height: 1,
    backgroundColor: Colors.border.light,
    marginLeft: Spacing.md + 40, // Icon width + margin
  },

  // ========== NAVIGATION ==========
  topAppBar: {
    height: 64,
    backgroundColor: Colors.surface.default,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: Spacing.md,
    ...Elevation.level2,
  },
  topAppBarTitle: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
  },
  bottomNav: {
    flexDirection: 'row' as const,
    backgroundColor: Colors.surface.elevated,
    paddingVertical: Spacing.sm,
    paddingBottom: Spacing.lg, // Safe area
    ...Elevation.level2,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingVertical: Spacing.xs,
  },
  bottomNavLabel: {
    ...Typography.labelMedium,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },
  bottomNavLabelActive: {
    ...Typography.labelMedium,
    color: Colors.primary.main,
    marginTop: Spacing.xs,
  },

  // ========== DIALOGS ==========
  dialog: {
    backgroundColor: Colors.surface.elevated,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    minWidth: 280,
    maxWidth: SCREEN_WIDTH - Spacing.xxl,
    ...Elevation.level5,
  },
  dialogTitle: {
    ...Typography.headlineSmall,
    color: Colors.text.primary,
    marginBottom: Spacing.md,
  },
  dialogContent: {
    ...Typography.bodyMedium,
    color: Colors.text.secondary,
  },
  dialogActions: {
    flexDirection: 'row' as const,
    justifyContent: 'flex-end' as const,
    marginTop: Spacing.lg,
    gap: Spacing.sm,
  },

  // ========== SNACKBAR ==========
  snackbar: {
    backgroundColor: Colors.secondary.dark,
    borderRadius: BorderRadius.xs,
    padding: Spacing.md,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
    ...Elevation.level3,
  },
  snackbarText: {
    ...Typography.bodyMedium,
    color: Colors.text.inverse,
    flex: 1,
  },
});

// ============================================
// 📱 SCREEN STYLES
// ============================================
export const ScreenStyles = StyleSheet.create({
  // Container
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  scrollContent: {
    padding: Spacing.md,
  },

  // Header
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background.default,
  },
  headerTitle: {
    ...Typography.headlineMedium,
    color: Colors.text.primary,
  },
  headerSubtitle: {
    ...Typography.bodyMedium,
    color: Colors.text.secondary,
    marginTop: Spacing.xs,
  },

  // Empty State
  emptyState: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: Spacing.xxl,
  },
  emptyStateText: {
    ...Typography.bodyLarge,
    color: Colors.text.secondary,
    textAlign: 'center' as const,
    marginTop: Spacing.md,
  },

  // Section
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.titleMedium,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md,
  },
});

// ============================================
// 🎵 VOICE INPUT STYLES
// ============================================
export const VoiceStyles = StyleSheet.create({
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary.main,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...Elevation.level4,
  },
  recordButtonRecording: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.error,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    ...Elevation.level4,
  },
  waveformContainer: {
    height: 120,
    backgroundColor: Colors.primary.container,
    borderRadius: BorderRadius.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.md,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    overflow: 'hidden' as const,
  },
  waveformBar: {
    width: 4,
    backgroundColor: Colors.primary.main,
    borderRadius: 2,
    marginHorizontal: 2,
  },
  transcriptionBox: {
    backgroundColor: Colors.surface.default,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
    minHeight: 100,
    ...Elevation.level1,
  },
  transcriptionText: {
    ...Typography.bodyLarge,
    color: Colors.text.primary,
  },
  transcriptionPlaceholder: {
    ...Typography.bodyLarge,
    color: Colors.text.hint,
  },
});

// ============================================
// 📋 PLAN CARD STYLES
// ============================================
export const PlanCardStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface.default,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginHorizontal: Spacing.md,
    marginVertical: Spacing.xs,
    ...Elevation.level1,
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
    marginBottom: Spacing.sm,
  },
  content: {
    ...Typography.bodyLarge,
    color: Colors.text.primary,
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    marginTop: Spacing.sm,
  },
  timeIcon: {
    marginRight: Spacing.xs,
  },
  timeText: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
  },
  tagsRow: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    marginTop: Spacing.sm,
    gap: Spacing.xs,
  },
  tag: {
    backgroundColor: Colors.primary.container,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  tagText: {
    ...Typography.labelSmall,
    color: Colors.primary.onContainer,
  },
});

// ============================================
// 🚀 ONBOARDING STYLES
// ============================================
export const OnboardingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.primary.main,
  },
  slide: {
    flex: 1,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: Spacing.xxl,
  },
  illustration: {
    width: 200,
    height: 200,
    marginBottom: Spacing.xxl,
  },
  title: {
    ...Typography.headlineLarge,
    color: Colors.text.inverse,
    textAlign: 'center' as const,
    marginBottom: Spacing.md,
  },
  description: {
    ...Typography.bodyLarge,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center' as const,
  },
  pagination: {
    flexDirection: 'row' as const,
    justifyContent: 'center' as const,
    marginTop: Spacing.xxl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    marginHorizontal: 4,
  },
  dotActive: {
    width: 24,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.text.inverse,
    marginHorizontal: 4,
  },
  skipButton: {
    position: 'absolute' as const,
    top: Spacing.xxl,
    right: Spacing.md,
  },
  skipButtonText: {
    ...Typography.labelLarge,
    color: Colors.text.inverse,
  },
  nextButton: {
    backgroundColor: Colors.text.inverse,
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xxl,
    marginTop: Spacing.xxl,
  },
  nextButtonText: {
    ...Typography.labelLarge,
    color: Colors.primary.main,
  },
});

// ============================================
// 🔧 THEME OBJECT (for context/provider)
// ============================================
export const Theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  elevation: Elevation,
} as const;

export type ThemeType = typeof Theme;

export default Theme;
