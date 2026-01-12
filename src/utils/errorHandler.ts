/**
 * Comprehensive Error Handling and User Feedback Utilities
 * Provides centralized error handling and user-friendly error messages
 * Integrates with Bugly for crash reporting
 */

import buglyService from '../services/BuglyService';

export interface AppError {
  code: string;
  message: string;
  details?: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  context?: { [key: string]: any };
}

export interface ErrorFeedbackOptions {
  title?: string;
  showDetails?: boolean;
  retryAction?: () => void;
  dismissAction?: () => void;
}

/**
 * Error handler class for centralized error management
 */
class ErrorHandler {
  private errors: AppError[] = [];
  private maxErrors = 100;

  /**
   * Log an error
   */
  logError(error: Error | string, context?: string, severity: AppError['severity'] = 'medium'): AppError {
    const appError: AppError = {
      code: this.generateErrorCode(),
      message: typeof error === 'string' ? error : error.message,
      details: typeof error === 'string' ? undefined : error.stack,
      timestamp: new Date().toISOString(),
      severity,
      context: context ? { context } : undefined,
    };

    // Add to error log
    this.errors.push(appError);

    // Keep only recent errors
    if (this.errors.length > this.maxErrors) {
      this.errors = this.errors.slice(-this.maxErrors);
    }

    // Log to console
    console.error(`[Error ${appError.code}]`, appError);

    // Send critical errors to Bugly for crash reporting
    if (severity === 'high' || severity === 'critical') {
      try {
        const errorMessage = typeof error === 'string' ? error : error.message;
        const errorStack = typeof error === 'string' ? '' : error.stack || '';
        const fullContext = `${context || ''}\nError Code: ${appError.code}\nSeverity: ${severity}`;
        buglyService.reportException('Error Handler', errorMessage, `${errorStack}\n${fullContext}`);
      } catch (buglyError) {
        console.error('Failed to send error to Bugly:', buglyError);
      }
    }

    return appError;
  }

  /**
   * Get user-friendly error message
   */
  getUserFriendlyMessage(error: Error | AppError): string {
    const message = error instanceof Error ? error.message : error.message;

    // Database errors
    if (message.includes('Database') || message.includes('SQLite')) {
      return 'A database error occurred. Please try again.';
    }

    // Network errors
    if (message.includes('network') || message.includes('fetch')) {
      return 'Network connection error. Please check your connection.';
    }

    // Permission errors
    if (message.includes('permission') || message.includes('denied')) {
      return 'Permission denied. Please check app permissions.';
    }

    // Storage errors
    if (message.includes('storage') || message.includes('disk')) {
      return 'Storage error. Please free up some space and try again.';
    }

    // Validation errors
    if (message.includes('validation') || message.includes('invalid')) {
      return 'Invalid input. Please check your data and try again.';
    }

    // Generic error message
    return 'An unexpected error occurred. Please try again.';
  }

  /**
   * Show error feedback to user
   */
  showErrorFeedback(
    error: Error | AppError,
    options: ErrorFeedbackOptions = {}
  ): void {
    const { Alert } = require('react-native');
    const message = this.getUserFriendlyMessage(error);

    const buttons = [
      {
        text: 'OK',
        onPress: options.dismissAction,
      },
    ];

    if (options.retryAction) {
      buttons.unshift({
        text: 'Retry',
        onPress: options.retryAction,
      });
    }

    if (options.showDetails && error instanceof Error) {
      console.error('Error details:', error);
    }

    Alert.alert(options.title || 'Error', message, buttons);
  }

  /**
   * Handle API/service errors
   */
  handleServiceError(
    error: any,
    serviceName: string,
    operation: string,
    options: ErrorFeedbackOptions = {}
  ): void {
    const context = `${serviceName}.${operation}`;
    const appError = this.logError(error, context, this.determineSeverity(error));

    this.showErrorFeedback(appError, options);
  }

  /**
   * Determine error severity based on error type
   */
  private determineSeverity(error: any): AppError['severity'] {
    const message = error?.message || '';

    if (message.includes('critical') || message.includes('fatal')) {
      return 'critical';
    }

    if (message.includes('permission') || message.includes('storage')) {
      return 'high';
    }

    if (message.includes('validation') || message.includes('network')) {
      return 'medium';
    }

    return 'low';
  }

  /**
   * Generate unique error code
   */
  private generateErrorCode(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `ERR-${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Get recent errors
   */
  getRecentErrors(limit: number = 10): AppError[] {
    return this.errors.slice(-limit);
  }

  /**
   * Clear error log
   */
  clearErrors(): void {
    this.errors = [];
  }

  /**
   * Create error handler wrapper for async functions
   */
  async withErrorHandling<T>(
    operation: () => Promise<T>,
    context: string,
    options: ErrorFeedbackOptions = {}
  ): Promise<T | null> {
    try {
      return await operation();
    } catch (error) {
      this.handleServiceError(error, 'ErrorHandler', context, options);
      return null;
    }
  }
}

// Export singleton instance
const errorHandlerInstance = new ErrorHandler();
export default errorHandlerInstance;

// Convenience functions for common error types
export const handleDatabaseError = (error: any, operation: string, options?: ErrorFeedbackOptions) => {
  errorHandlerInstance.handleServiceError(error, 'Database', operation, options);
};

export const handleNetworkError = (error: any, operation: string, options?: ErrorFeedbackOptions) => {
  errorHandlerInstance.handleServiceError(error, 'Network', operation, options);
};

export const handleValidationError = (error: any, operation: string, options?: ErrorFeedbackOptions) => {
  errorHandlerInstance.handleServiceError(error, 'Validation', operation, options);
};

export const handleStorageError = (error: any, operation: string, options?: ErrorFeedbackOptions) => {
  errorHandlerInstance.handleServiceError(error, 'Storage', operation, options);
};
