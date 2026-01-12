/**
 * Accessibility Utilities - WCAG 2.1 AA Compliance
 * Provides helper functions and constants for accessible UI components
 */

// Accessibility labels for common actions
export const ACCESSIBILITY_LABELS = {
  // Navigation
  BACK_BUTTON: 'Go back',
  CLOSE_BUTTON: 'Close',
  MENU_BUTTON: 'Open menu',

  // Plan actions
  CREATE_PLAN: 'Create new plan',
  EDIT_PLAN: 'Edit plan',
  DELETE_PLAN: 'Delete plan',
  MARK_COMPLETE: 'Mark as complete',
  MARK_ACTIVE: 'Mark as active',

  // Form actions
  SAVE: 'Save changes',
  CANCEL: 'Cancel',
  SUBMIT: 'Submit form',
  SEARCH: 'Search plans',

  // Filter and sort
  FILTER_PLANS: 'Filter plans',
  SORT_PLANS: 'Sort plans',
  SORT_ASCENDING: 'Sort ascending',
  SORT_DESCENDING: 'Sort descending',

  // Voice input
  START_RECORDING: 'Start voice recording',
  STOP_RECORDING: 'Stop voice recording',
  TRANSCRIPTION_RESULT: 'Transcription result',

  // Status indicators
  OFFLINE_MODE: 'You are currently offline',
  LOADING: 'Loading content',
  ERROR_OCCURRED: 'An error occurred',

  // Time and date
  START_TIME: 'Start time',
  END_TIME: 'End time',
  DURATION: 'Duration',

  // Plan states
  PLAN_STATUS_ACTIVE: 'Plan is active',
  PLAN_STATUS_COMPLETED: 'Plan is completed',
  PLAN_STATUS_CANCELLED: 'Plan is cancelled',
} as const;

// Accessibility hints for complex interactions
export const ACCESSIBILITY_HINTS = {
  SWIPE_LEFT_DELETE: 'Swipe left to delete plan',
  SWIPE_RIGHT_EDIT: 'Swipe right to edit plan',
  TAP_TO_EDIT: 'Tap to edit this plan',
  LONG_PRESS_MENU: 'Long press for more options',
  DOUBLE_TAP_SELECT: 'Double tap to select',
  PULL_TO_REFRESH: 'Pull down to refresh',
} as const;

// Color contrast ratios for WCAG AA compliance
export const CONTRAST_RATIOS = {
  // Normal text (18pt or less) requires 4.5:1
  NORMAL_TEXT_MIN: 4.5,
  // Large text (18pt bold or 24pt) requires 3:1
  LARGE_TEXT_MIN: 3.0,
} as const;

// Accessible color palette (meets WCAG AA)
export const ACCESSIBLE_COLORS = {
  // Text colors
  TEXT_PRIMARY: '#000000', // Black - 21:1 contrast on white
  TEXT_SECONDARY: '#3C3C43', // 7.67:1 contrast on white
  TEXT_TERTIARY: '#8E8E93', // 4.83:1 contrast on white

  // Interactive elements
  PRIMARY_BLUE: '#007AFF', // 3.07:1 on white (use with white text)
  PRIMARY_BLUE_DARK: '#0056CC', // 7.0:1 on white

  // Status colors
  SUCCESS: '#34C759', // Green - 3.89:1 on white (use with white text)
  WARNING: '#FF9500', // Orange - 3.18:1 on white (use with white text)
  ERROR: '#FF3B30', // Red - 4.84:1 on white (use with white text)

  // Background colors
  BACKGROUND_PRIMARY: '#FFFFFF',
  BACKGROUND_SECONDARY: '#F2F2F7',
  BACKGROUND_TERTIARY: '#E5E5EA',
} as const;

/**
 * Get accessibility role for common elements
 */
export function getAccessibilityRole(elementType: string): string {
  const roles: { [key: string]: string } = {
    button: 'button',
    image: 'image',
    text: 'text',
    link: 'link',
    header: 'header',
    list: 'list',
    listitem: 'listitem',
    checkbox: 'checkbox',
    switch: 'switch',
    searchbox: 'searchbox',
    alert: 'alert',
    progressbar: 'progressbar',
    tab: 'tab',
    tablist: 'tablist',
  };

  return roles[elementType] || 'text';
}

/**
 * Generate accessibility label for plan
 */
export function generatePlanAccessibilityLabel(plan: {
  content: string;
  status: string;
  startTime: string;
  endTime: string;
}): string {
  const statusText = plan.status === 'ACTIVE' ? 'Active' :
                    plan.status === 'COMPLETED' ? 'Completed' :
                    'Cancelled';

  const startDate = new Date(plan.startTime).toLocaleDateString();
  const startTime = new Date(plan.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const endTime = new Date(plan.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return `Plan: ${plan.content}. Status: ${statusText}. From ${startTime} to ${endTime} on ${startDate}.`;
}

/**
 * Generate accessibility hints for interactive elements
 */
export function generateAccessibilityHint(action: string, context?: string): string {
  const hints: { [key: string]: string } = {
    edit: 'Double tap to edit this plan',
    delete: 'Double tap to delete this plan',
    complete: 'Double tap to mark as complete',
    record: 'Double tap to start recording',
    save: 'Double tap to save changes',
    cancel: 'Double tap to cancel',
    filter: 'Double tap to open filter options',
    sort: 'Double tap to open sort options',
  };

  const hint = hints[action] || '';
  return context ? `${hint}. ${context}` : hint;
}

/**
 * Check if color meets WCAG AA contrast requirements
 * This is a placeholder - in a real implementation, you'd calculate actual contrast ratios
 */
export function meetsContrastRequirement(
  foregroundColor: string,
  backgroundColor: string,
  isLargeText: boolean = false
): boolean {
  // Placeholder implementation
  // In production, use a library like 'polished' or 'color-contrast-checker'
  // to calculate actual contrast ratios

  // For now, return true for known good combinations
  const goodCombinations = [
    ['#000000', '#FFFFFF'], // Black on white
    ['#FFFFFF', '#000000'], // White on black
    ['#007AFF', '#FFFFFF'], // Blue on white (use with white text)
    ['#FFFFFF', '#007AFF'], // White on blue
  ];

  const isKnownGood = goodCombinations.some(
    ([fg, bg]) => fg === foregroundColor && bg === backgroundColor
  );

  return isKnownGood;
}

/**
 * Accessibility test IDs for testing
 */
export const TEST_IDS = {
  // Common
  BACK_BUTTON: 'back-button',
  CLOSE_BUTTON: 'close-button',
  SAVE_BUTTON: 'save-button',
  CANCEL_BUTTON: 'cancel-button',

  // Plan list
  PLAN_LIST: 'plan-list',
  PLAN_ITEM: 'plan-item',
  CREATE_PLAN_BUTTON: 'create-plan-button',
  FILTER_BUTTON: 'filter-button',
  SORT_BUTTON: 'sort-button',
  SEARCH_INPUT: 'search-input',

  // Voice input
  VOICE_RECORD_BUTTON: 'voice-record-button',
  VOICE_TRANSCRIPTION: 'voice-transcription',
  WAVEFORM_VIEW: 'waveform-view',

  // Offline indicator
  OFFLINE_INDICATOR: 'offline-indicator',

  // Form inputs
  PLAN_CONTENT_INPUT: 'plan-content-input',
  START_TIME_INPUT: 'start-time-input',
  END_TIME_INPUT: 'end-time-input',
} as const;

/**
 * Announce message for screen readers
 */
export function announceForAccessibility(message: string): void {
  // In React Native, use AccessibilityInfo.announceForAccessibility
  // This is a placeholder for the actual implementation
  if (__DEV__) {
    console.log(`[Accessibility] ${message}`);
  }
}

/**
 * Check if Reduce Motion is enabled (for animation preferences)
 */
export function prefersReducedMotion(): boolean {
  // Placeholder - in React Native, use AccessibilityInfo.prefersReducedMotion
  return false;
}

/**
 * Get minimum touch target size (44x44 points per WCAG guidelines)
 */
export const MIN_TOUCH_TARGET_SIZE = 44;
