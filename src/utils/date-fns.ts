import {
  parseISO,
  format,
  isAfter,
  isBefore,
  addDays,
  addHours,
  addMinutes,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  differenceInMinutes,
  differenceInHours,
  differenceInDays,
  isValid,
} from 'date-fns';
import { zhCN } from 'date-fns/locale';

/**
 * Date and time utility functions for the React Native time management app
 * Provides date parsing, formatting, validation, and comparison operations
 */

/**
 * Format a date to a readable string
 * @param date - Date to format
 * @param formatStr - Format string (default: 'yyyy-MM-dd HH:mm')
 * @returns Formatted date string
 */
export const formatDate = (date: Date | string, formatStr: string = 'yyyy-MM-dd HH:mm'): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatStr, { locale: zhCN });
  } catch (error) {
    console.error('Date formatting error:', error);
    return '';
  }
};

/**
 * Format date to Chinese display format
 * @param date - Date to format
 * @returns Formatted Chinese date string
 */
export const formatDateChinese = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'yyyy年MM月dd日 HH:mm', { locale: zhCN });
  } catch (error) {
    console.error('Date formatting error:', error);
    return '';
  }
};

/**
 * Format time only (HH:mm)
 * @param date - Date to format
 * @returns Time string
 */
export const formatTime = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'HH:mm');
  } catch (error) {
    console.error('Time formatting error:', error);
    return '';
  }
};

/**
 * Format relative time (e.g., "2 hours ago", "in 3 days")
 * @param date - Date to format
 * @returns Relative time string
 */
export const formatRelativeTime = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    const now = new Date();

    const diffMinutes = differenceInMinutes(dateObj, now);

    if (Math.abs(diffMinutes) < 1) {
      return '刚刚';
    }

    if (Math.abs(diffMinutes) < 60) {
      const abs = Math.abs(diffMinutes);
      return diffMinutes > 0 ? `${abs}分钟后` : `${abs}分钟前`;
    }

    const diffHours = differenceInHours(dateObj, now);
    if (Math.abs(diffHours) < 24) {
      const abs = Math.abs(diffHours);
      return diffHours > 0 ? `${abs}小时后` : `${abs}小时前`;
    }

    const diffDays = differenceInDays(dateObj, now);
    if (Math.abs(diffDays) < 7) {
      const abs = Math.abs(diffDays);
      return diffDays > 0 ? `${abs}天后` : `${abs}天前`;
    }

    return formatDateChinese(dateObj);
  } catch (error) {
    console.error('Relative time formatting error:', error);
    return '';
  }
};

/**
 * Parse a date string to Date object
 * @param dateStr - Date string to parse
 * @returns Date object or null if invalid
 */
export const parseDate = (dateStr: string): Date | null => {
  try {
    const date = parseISO(dateStr);
    return isValid(date) ? date : null;
  } catch (error) {
    console.error('Date parsing error:', error);
    return null;
  }
};

/**
 * Validate if a date is in the future (or within past 24 hours)
 * @param date - Date to validate
 * @returns True if valid
 */
export const isValidPlanDate = (date: Date | string): boolean => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    const now = new Date();
    const yesterday = addDays(now, -1);

    return isValid(dateObj) && (isAfter(dateObj, yesterday) || dateObj.getTime() === now.getTime());
  } catch (error) {
    console.error('Date validation error:', error);
    return false;
  }
};

/**
 * Check if end date is after start date
 * @param startDate - Start date
 * @param endDate - End date
 * @returns True if endDate is after startDate
 */
export const isEndAfterStart = (startDate: Date | string, endDate: Date | string): boolean => {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    return isAfter(end, start);
  } catch (error) {
    console.error('Date comparison error:', error);
    return false;
  }
};

/**
 * Calculate duration between two dates in minutes
 * @param startDate - Start date
 * @param endDate - End date
 * @returns Duration in minutes
 */
export const getDurationMinutes = (startDate: Date | string, endDate: Date | string): number => {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;
    return Math.abs(differenceInMinutes(end, start));
  } catch (error) {
    console.error('Duration calculation error:', error);
    return 0;
  }
};

/**
 * Validate plan duration (minimum 5 minutes, maximum 30 days)
 * @param startDate - Start date
 * @param endDate - End date
 * @returns True if duration is valid
 */
export const isValidPlanDuration = (startDate: Date | string, endDate: Date | string): boolean => {
  try {
    const start = typeof startDate === 'string' ? parseISO(startDate) : startDate;
    const end = typeof endDate === 'string' ? parseISO(endDate) : endDate;

    const durationMinutes = differenceInMinutes(end, start);

    // Minimum 5 minutes
    if (durationMinutes < 5) {
      return false;
    }

    // Maximum 30 days (43200 minutes)
    if (durationMinutes > 43200) {
      return false;
    }

    return true;
  } catch (error) {
    console.error('Duration validation error:', error);
    return false;
  }
};

/**
 * Get date range boundaries
 * @param date - Reference date
 * @param range - Range type ('day', 'week', 'month')
 * @returns Object with start and end dates
 */
export const getDateRange = (
  date: Date,
  range: 'day' | 'week' | 'month'
): { start: Date; end: Date } => {
  switch (range) {
    case 'day':
      return {
        start: startOfDay(date),
        end: endOfDay(date),
      };
    case 'week':
      return {
        start: startOfWeek(date, { weekStartsOn: 1 }), // Monday
        end: endOfWeek(date, { weekStartsOn: 1 }),
      };
    case 'month':
      return {
        start: startOfMonth(date),
        end: endOfMonth(date),
      };
    default:
      return {
        start: startOfDay(date),
        end: endOfDay(date),
      };
  }
};

/**
 * Create a new date with time components
 * @param date - Base date (optional, defaults to now)
 * @param hours - Hours (0-23)
 * @param minutes - Minutes (0-59)
 * @returns New Date object
 */
export const createDateWithTime = (date: Date = new Date(), hours: number = 0, minutes: number = 0): Date => {
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
};

/**
 * Check if two dates are on the same day
 * @param date1 - First date
 * @param date2 - Second date
 * @returns True if same day
 */
export const isSameDay = (date1: Date | string, date2: Date | string): boolean => {
  try {
    const d1 = typeof date1 === 'string' ? parseISO(date1) : date1;
    const d2 = typeof date2 === 'string' ? parseISO(date2) : date2;

    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  } catch (error) {
    console.error('Date comparison error:', error);
    return false;
  }
};

/**
 * Convert date to ISO string for storage
 * @param date - Date to convert
 * @returns ISO string
 */
export const toISODate = (date: Date): string => {
  return date.toISOString();
};

/**
 * Get current date in ISO format
 * @returns Current date ISO string
 */
export const getCurrentDateISO = (): string => {
  return new Date().toISOString();
};

/**
 * Add time to a date
 * @param date - Base date
 * @param amount - Amount to add
 * @param unit - Unit ('minutes', 'hours', 'days')
 * @returns New date
 */
export const addTime = (date: Date, amount: number, unit: 'minutes' | 'hours' | 'days'): Date => {
  switch (unit) {
    case 'minutes':
      return addMinutes(date, amount);
    case 'hours':
      return addHours(date, amount);
    case 'days':
      return addDays(date, amount);
    default:
      return date;
  }
};
