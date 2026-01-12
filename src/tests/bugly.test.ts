/**
 * Bugly Integration Tests
 * Tests for Bugly crash reporting and error tracking
 */

import buglyService from '../services/BuglyService';

describe('Bugly Service Integration', () => {
  beforeAll(() => {
    // Initialize Bugly before tests
    buglyService.init({
      appId: 'test-app-id',
      versionName: '1.0.0',
      versionCode: '1',
      debugMode: true,
    });
  });

  describe('Initialization', () => {
    test('should initialize Bugly service', () => {
      expect(buglyService.isInitialized()).toBe(true);
    });

    test('should get SDK version', async () => {
      const version = await buglyService.getSDKVersion();
      expect(version).toBeDefined();
      expect(version?.version).toBeDefined();
    });
  });

  describe('User Information', () => {
    test('should set user identifier', async () => {
      const result = await buglyService.setUserIdentifier('test-user-123');
      expect(result).toBeUndefined();
    });

    test('should set user extra data', async () => {
      const result = await buglyService.setUserExtraData('environment', 'test');
      expect(result).toBeUndefined();
    });

    test('should set and get tag', async () => {
      const tag = 12345;
      const setResult = await buglyService.setTag(tag);
      expect(setResult?.tag).toBe(tag);

      const getResult = await buglyService.getTag();
      expect(getResult?.tag).toBe(tag);
    });
  });

  describe('Exception Reporting', () => {
    test('should test crash reporting', async () => {
      const result = await buglyService.testException();
      expect(result).toBeDefined();
      expect(result).toContain('Exception sent');
    });

    test('should report custom exception', async () => {
      const category = 'Test Category';
      const message = 'Test Exception Message';
      const stack = 'Test Stack Trace';

      const result = await buglyService.reportException(category, message, stack);
      expect(result).toBeDefined();
      expect(result).toContain('exception sent');
    });

    test('should report JavaScript error', async () => {
      const error = new Error('Test JS Error');
      const context = 'Test Context';

      const result = await buglyService.reportJSError(error, context);
      expect(result).toBeUndefined();
    });

    test('should report promise rejection', async () => {
      const reason = { code: 'TEST_ERROR', message: 'Test rejection' };
      const context = 'Test Context';

      const result = await buglyService.reportPromiseRejection(reason, context);
      expect(result).toBeUndefined();
    });
  });

  describe('Configuration', () => {
    test('should set app version', async () => {
      const version = '2.0.0';
      const result = await buglyService.setAppVersion(version);
      expect(result).toBeUndefined();
    });
  });
});
