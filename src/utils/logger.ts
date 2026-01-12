/**
 * Comprehensive Logging Utility
 * Provides structured logging with different levels and contexts
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  timestamp: number;
  source?: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;
  private isEnabled: boolean = true;

  /**
   * Set maximum number of logs to keep in memory
   */
  setMaxLogs(max: number): void {
    this.maxLogs = max;
  }

  /**
   * Enable or disable logging
   */
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
  }

  /**
   * Create a log entry
   */
  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: string,
    data?: any,
    source?: string
  ): LogEntry {
    const entry: LogEntry = {
      level,
      message,
      context,
      data,
      timestamp: Date.now(),
      source: source || this.getCallerInfo(),
    };

    // Add to logs
    this.logs.push(entry);

    // Trim old logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    return entry;
  }

  /**
   * Get caller information (file and line)
   */
  private getCallerInfo(): string {
    try {
      const stack = new Error().stack;
      if (!stack) return 'unknown';

      const lines = stack.split('\n');
      // Find the line that is not part of this Logger class
      const callerLine = lines.find((line) => !line.includes('logger.ts') && !line.includes('Logger'));

      if (callerLine) {
        const match = callerLine.match(/at\s+(.+)/);
        if (match && match[1]) {
          return match[1];
        }
      }
    } catch {
      // Ignore errors
    }
    return 'unknown';
  }

  /**
   * Format log entry for console output
   */
  private formatLogEntry(entry: LogEntry): string {
    const timestamp = new Date(entry.timestamp).toISOString();
    const contextStr = entry.context ? `[${entry.context}]` : '';
    const sourceStr = entry.source ? `(${entry.source})` : '';

    return `[${timestamp}] [${entry.level.toUpperCase()}] ${contextStr} ${entry.message} ${sourceStr}`;
  }

  /**
   * Debug level logging
   */
  debug(message: string, context?: string, data?: any): void {
    if (!this.isEnabled) return;

    const entry = this.createLogEntry('debug', message, context, data);

    if (__DEV__) {
      console.debug(this.formatLogEntry(entry), data || '');
    }
  }

  /**
   * Info level logging
   */
  info(message: string, context?: string, data?: any): void {
    if (!this.isEnabled) return;

    const entry = this.createLogEntry('info', message, context, data);

    if (__DEV__) {
      console.info(this.formatLogEntry(entry), data || '');
    }
  }

  /**
   * Warning level logging
   */
  warn(message: string, context?: string, data?: any): void {
    if (!this.isEnabled) return;

    const entry = this.createLogEntry('warn', message, context, data);

    if (__DEV__) {
      console.warn(this.formatLogEntry(entry), data || '');
    }
  }

  /**
   * Error level logging
   */
  error(message: string, context?: string, data?: any, error?: Error): void {
    if (!this.isEnabled) return;

    const entry = this.createLogEntry('error', message, context, data);

    if (__DEV__) {
      console.error(this.formatLogEntry(entry), data || '', error || '');
    }
  }

  /**
   * Log API request
   */
  logApiRequest(method: string, url: string, data?: any): void {
    this.info(`API Request: ${method} ${url}`, 'API', { requestData: data });
  }

  /**
   * Log API response
   */
  logApiResponse(method: string, url: string, status: number, data?: any, duration?: number): void {
    const context = 'API';
    const message = `API Response: ${method} ${url} - ${status}`;

    if (status >= 400) {
      this.error(message, context, { responseData: data, duration }, undefined);
    } else {
      this.info(message, context, { responseData: data, duration });
    }
  }

  /**
   * Log API error
   */
  logApiError(method: string, url: string, error: Error, data?: any): void {
    this.error(`API Error: ${method} ${url}`, 'API', { errorData: data }, error);
  }

  /**
   * Log user action
   */
  logUserAction(action: string, context?: string, data?: any): void {
    this.info(`User Action: ${action}`, 'USER', data);
  }

  /**
   * Log performance metric
   */
  logPerformance(operation: string, duration: number, context?: string): void {
    this.info(`Performance: ${operation} took ${duration}ms`, 'PERF', { duration, context });
  }

  /**
   * Log state change
   */
  logStateChange(reducer: string, action: string, prevState?: any, nextState?: any): void {
    this.debug(`State Change: ${action} in ${reducer}`, 'STATE', {
      prevState,
      nextState,
    });
  }

  /**
   * Get all logs
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs by level
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter((log) => log.level === level);
  }

  /**
   * Get logs by context
   */
  getLogsByContext(context: string): LogEntry[] {
    return this.logs.filter((log) => log.context === context);
  }

  /**
   * Clear all logs
   */
  clear(): void {
    this.logs = [];
  }

  /**
   * Export logs to JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Get log statistics
   */
  getStats(): {
    total: number;
    byLevel: Record<LogLevel, number>;
    byContext: Record<string, number>;
  } {
    const byLevel: Record<LogLevel, number> = {
      debug: 0,
      info: 0,
      warn: 0,
      error: 0,
    };

    const byContext: Record<string, number> = {};

    this.logs.forEach((log) => {
      byLevel[log.level]++;
      if (log.context) {
        byContext[log.context] = (byContext[log.context] || 0) + 1;
      }
    });

    return {
      total: this.logs.length,
      byLevel,
      byContext,
    };
  }
}

// Export singleton instance
const logger = new Logger();
export default logger;

// Convenience functions
export const logDebug = (message: string, context?: string, data?: any) => logger.debug(message, context, data);
export const logInfo = (message: string, context?: string, data?: any) => logger.info(message, context, data);
export const logWarn = (message: string, context?: string, data?: any) => logger.warn(message, context, data);
export const logError = (message: string, context?: string, data?: any, error?: Error) => logger.error(message, context, data, error);
