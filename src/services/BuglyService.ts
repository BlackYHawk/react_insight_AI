/**
 * Bugly Crash Monitoring Service
 * Provides crash reporting and error tracking
 * Supports both Android and iOS platforms
 */

import { NativeModules, Platform } from 'react-native';

export interface BuglyConfig {
  appId: string;
  appKey?: string;
  channel?: string;
  versionName?: string;
  versionCode?: string;
  debugMode?: boolean;
}

export interface UserInfo {
  userId?: string;
  userExtra?: Record<string, string>;
}

class BuglyService {
  private initialized = false;
  private userInfo: UserInfo = {};
  private isDebugMode: boolean = __DEV__;

  /**
   * Initialize Bugly crash reporting
   * Note: Bugly is initialized automatically in native code (MainApplication.kt/AppDelegate.swift)
   * This method is used to set additional configuration from JS side
   */
  init(config: BuglyConfig): void {
    if (this.initialized) {
      console.warn('[Bugly] Already initialized');
      return;
    }

    try {
      this.isDebugMode = config.debugMode ?? __DEV__;
      this.initialized = true;

      // Set app version
      this.setAppVersion(config.versionName || '1.0.0');

      // Set user info if available
      if (this.userInfo.userId) {
        this.setUserIdentifier(this.userInfo.userId);
      }

      if (this.userInfo.userExtra) {
        Object.entries(this.userInfo.userExtra).forEach(([key, value]) => {
          this.setUserExtraData(key, value);
        });
      }

      console.log('[Bugly] Service initialized successfully', { config: { ...config, appKey: '***' } });
    } catch (error) {
      console.error('[Bugly] Failed to initialize:', error);
    }
  }

  /**
   * Set user identifier
   */
  setUserIdentifier(userId: string): Promise<void> {
    this.userInfo.userId = userId;

    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android') {
          NativeModules.BuglyModule?.setUserIdentifier(userId)
            .then(() => resolve())
            .catch(() => resolve());
        } else if (Platform.OS === 'ios') {
          NativeModules.BuglyModule?.setUserIdentifier(userId)
            .then(() => resolve())
            .catch(() => resolve());
        } else {
          resolve();
        }
      } catch (error) {
        console.error('[Bugly] Failed to set user identifier:', error);
        resolve();
      }
    });
  }

  /**
   * Set user extra data
   */
  setUserExtraData(key: string, value: string): Promise<void> {
    if (!this.userInfo.userExtra) {
      this.userInfo.userExtra = {};
    }
    this.userInfo.userExtra[key] = value;

    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android') {
          NativeModules.BuglyModule?.setUserExtraData(key, value)
            .then(() => resolve())
            .catch(() => resolve());
        } else if (Platform.OS === 'ios') {
          NativeModules.BuglyModule?.setUserExtraData(key, value)
            .then(() => resolve())
            .catch(() => resolve());
        } else {
          resolve();
        }
      } catch (error) {
        console.error('[Bugly] Failed to set user extra data:', error);
        resolve();
      }
    });
  }

  /**
   * Set tag
   */
  setTag(tag: number): Promise<{ tag: number } | null> {
    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android') {
          NativeModules.BuglyModule?.setTag(tag)
            .then((result: any) => resolve(result))
            .catch(() => resolve(null));
        } else if (Platform.OS === 'ios') {
          NativeModules.BuglyModule?.setTag(tag)
            .then((result: any) => resolve(result))
            .catch(() => resolve(null));
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('[Bugly] Failed to set tag:', error);
        resolve(null);
      }
    });
  }

  /**
   * Get tag
   */
  getTag(): Promise<{ tag: number } | null> {
    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android' || Platform.OS === 'ios') {
          NativeModules.BuglyModule?.getTag()
            .then((result: any) => resolve(result))
            .catch(() => resolve(null));
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('[Bugly] Failed to get tag:', error);
        resolve(null);
      }
    });
  }

  /**
   * Set app version
   */
  setAppVersion(version: string): Promise<void> {
    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android') {
          NativeModules.BuglyModule?.setAppVersion(version)
            .then(() => resolve())
            .catch(() => resolve());
        } else if (Platform.OS === 'ios') {
          NativeModules.BuglyModule?.setAppVersion(version)
            .then(() => resolve())
            .catch(() => resolve());
        } else {
          resolve();
        }
      } catch (error) {
        console.error('[Bugly] Failed to set app version:', error);
        resolve();
      }
    });
  }

  /**
   * Test crash reporting
   * This will trigger a test exception to verify Bugly integration
   */
  testException(): Promise<string> {
    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android') {
          NativeModules.BuglyModule?.testException()
            .then((result: string) => {
              console.log('[Bugly] Test exception sent:', result);
              resolve(result);
            })
            .catch((error: any) => {
              console.error('[Bugly] Test exception failed:', error);
              resolve('Test exception failed');
            });
        } else if (Platform.OS === 'ios') {
          NativeModules.BuglyModule?.testException()
            .then((result: string) => {
              console.log('[Bugly] Test exception sent:', result);
              resolve(result);
            })
            .catch((error: any) => {
              console.error('[Bugly] Test exception failed:', error);
              resolve('Test exception failed');
            });
        } else {
          resolve('Platform not supported');
        }
      } catch (error) {
        console.error('[Bugly] Failed to test exception:', error);
        resolve('Test exception failed');
      }
    });
  }

  /**
   * Report custom exception
   */
  reportException(category: string, message: string, stack: string): Promise<string> {
    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android') {
          NativeModules.BuglyModule?.reportException(category, message, stack)
            .then((result: string) => {
              console.log('[Bugly] Custom exception sent:', result);
              resolve(result);
            })
            .catch((error: any) => {
              console.error('[Bugly] Custom exception failed:', error);
              resolve('Custom exception failed');
            });
        } else if (Platform.OS === 'ios') {
          NativeModules.BuglyModule?.reportException(category, message, stack)
            .then((result: string) => {
              console.log('[Bugly] Custom exception sent:', result);
              resolve(result);
            })
            .catch((error: any) => {
              console.error('[Bugly] Custom exception failed:', error);
              resolve('Custom exception failed');
            });
        } else {
          resolve('Platform not supported');
        }
      } catch (error) {
        console.error('[Bugly] Failed to report custom exception:', error);
        resolve('Custom exception failed');
      }
    });
  }

  /**
   * Get Bugly SDK version
   */
  getSDKVersion(): Promise<{ version: string } | null> {
    return new Promise((resolve) => {
      try {
        if (Platform.OS === 'android' || Platform.OS === 'ios') {
          NativeModules.BuglyModule?.getSDKVersion()
            .then((result: any) => resolve(result))
            .catch(() => resolve(null));
        } else {
          resolve(null);
        }
      } catch (error) {
        console.error('[Bugly] Failed to get SDK version:', error);
        resolve(null);
      }
    });
  }

  /**
   * Report JavaScript error to Bugly
   */
  reportJSError(error: Error, context?: string): Promise<void> {
    const category = 'JavaScript Error';
    const message = error.message || 'Unknown error';
    const stack = error.stack || new Error().stack || 'No stack trace';
    const fullStack = `${message}\n${stack}\n${context ? `\nContext: ${context}` : ''}`;

    return this.reportException(category, message, fullStack).then(() => undefined);
  }

  /**
   * Report promise rejection to Bugly
   */
  reportPromiseRejection(reason: any, context?: string): Promise<void> {
    const category = 'Promise Rejection';
    const message = typeof reason === 'string' ? reason : JSON.stringify(reason);
    const stack = reason?.stack || 'No stack trace';
    const fullStack = `${message}\n${stack}\n${context ? `\nContext: ${context}` : ''}`;

    return this.reportException(category, message, fullStack).then(() => undefined);
  }

  /**
   * Check if Bugly service is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }

  /**
   * Get current user info
   */
  getUserInfo(): UserInfo {
    return { ...this.userInfo };
  }
}

// Export singleton instance
const buglyService = new BuglyService();
export default buglyService;

// Export convenience functions
export const setBuglyUserId = (userId: string) => buglyService.setUserIdentifier(userId);
export const setBuglyUserData = (key: string, value: string) => buglyService.setUserExtraData(key, value);
export const setBuglyTag = (tag: number) => buglyService.setTag(tag);
export const testBuglyException = () => buglyService.testException();
export const reportJSErrorToBugly = (error: Error, context?: string) => buglyService.reportJSError(error, context);
export const reportRejectionToBugly = (reason: any, context?: string) => buglyService.reportPromiseRejection(reason, context);
