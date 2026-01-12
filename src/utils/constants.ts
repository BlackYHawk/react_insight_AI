/**
 * Application constants
 */

// Database
export const DATABASE_NAME = 'TimeManager.db';

// Time formats
export const DATE_FORMAT = 'yyyy-MM-dd';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'yyyy-MM-dd HH:mm';

// Validation
export const MAX_PLAN_CONTENT_LENGTH = 500;
export const MAX_TAG_NAME_LENGTH = 50;
export const MAX_LOCATION_NAME_LENGTH = 100;

// Colors
export const DEFAULT_TAG_COLORS = [
  '#FF5733', // Red
  '#33FF57', // Green
  '#3357FF', // Blue
  '#FF33F5', // Pink
  '#F5FF33', // Yellow
  '#33FFF5', // Cyan
  '#FF8C33', // Orange
  '#8C33FF', // Purple
];

// Performance
export const LIST_VIRTUALIZATION_THRESHOLD = 100;
export const SEARCH_DEBOUNCE_MS = 300;

// UI
export const ANIMATION_DURATION = 300;
export const TOAST_DURATION = 2000;

// Offline
export const OFFLINE_MODE = true; // Always offline-first
