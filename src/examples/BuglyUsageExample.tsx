/**
 * Bugly Usage Examples
 * 展示如何在React Native应用中使用Bugly监控功能
 */

import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import buglyService from '../services/BuglyService';

/**
 * Bugly使用示例组件
 * 在实际应用中，你可以根据需要将这些功能集成到你的界面中
 */
export const BuglyUsageExample: React.FC = () => {
  const [sdkVersion, setSdkVersion] = useState<string>('Unknown');

  /**
   * 测试Bugly集成
   */
  const handleTestCrash = async () => {
    Alert.alert(
      'Bugly Test',
      'This will trigger a test crash to verify Bugly integration. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'OK',
          onPress: async () => {
            const result = await buglyService.testException();
            Alert.alert('Test Result', result);
          },
        },
      ]
    );
  };

  /**
   * 测试自定义异常上报
   */
  const handleTestCustomException = async () => {
    try {
      throw new Error('This is a custom test exception');
    } catch (error) {
      await buglyService.reportJSError(error as Error, 'BuglyUsageExample');
      Alert.alert('Success', 'Custom exception reported to Bugly');
    }
  };

  /**
   * 设置用户信息
   */
  const handleSetUserInfo = async () => {
    await buglyService.setUserIdentifier('demo_user_123');
    await buglyService.setUserExtraData('environment', 'development');
    await buglyService.setUserExtraData('user_type', 'premium');
    Alert.alert('Success', 'User info set in Bugly');
  };

  /**
   * 设置标签
   */
  const handleSetTag = async () => {
    const result = await buglyService.setTag(1001);
    if (result) {
      Alert.alert('Success', `Tag set to: ${result.tag}`);
    }
  };

  /**
   * 获取SDK版本
   */
  const handleGetSDKVersion = async () => {
    const version = await buglyService.getSDKVersion();
    if (version) {
      setSdkVersion(version.version);
    }
  };

  /**
   * 测试Promise拒绝上报
   */
  const handleTestPromiseRejection = async () => {
    Promise.reject({ code: 'TEST_ERROR', message: 'This is a test promise rejection' })
      .catch(async (reason) => {
        await buglyService.reportPromiseRejection(reason, 'BuglyUsageExample');
        Alert.alert('Success', 'Promise rejection reported to Bugly');
      });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bugly Integration Examples</Text>
      <Text style={styles.subtitle}>SDK Version: {sdkVersion}</Text>

      <View style={styles.buttonContainer}>
        <Button title="Test Crash Reporting" onPress={handleTestCrash} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Test Custom Exception" onPress={handleTestCustomException} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Set User Info" onPress={handleSetUserInfo} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Set Tag" onPress={handleSetTag} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Get SDK Version" onPress={handleGetSDKVersion} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Test Promise Rejection" onPress={handleTestPromiseRejection} />
      </View>

      <Text style={styles.info}>
        Note: Check Bugly console to see reported crashes and exceptions.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  buttonContainer: {
    marginBottom: 15,
  },
  info: {
    marginTop: 20,
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
});

/**
 * 在应用中使用Bugly的最佳实践示例
 */

// 1. 全局错误处理
export const setupGlobalErrorHandling = () => {
  // 设置全局Promise拒绝处理
  if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
      buglyService.reportPromiseRejection(event.reason, 'Global Promise Handler');
    });

    // 设置全局错误处理
    window.addEventListener('error', (event) => {
      const error = new Error(event.message);
      error.stack = event.error?.stack || '';
      buglyService.reportJSError(error, 'Global Error Handler');
    });
  }
};

// 2. API错误自动上报
export const apiErrorHandler = async (error: any, apiName: string) => {
  if (error.response) {
    // HTTP错误
    const errorInfo = {
      status: error.response.status,
      data: error.response.data,
      url: error.config?.url,
    };
    await buglyService.reportException('API Error', `${apiName} failed`, JSON.stringify(errorInfo));
  } else if (error.request) {
    // 网络错误
    await buglyService.reportException('Network Error', `${apiName} network error`, error.message);
  }
};

// 3. 用户行为追踪（可选功能）
export const trackUserAction = async (action: string, params?: any) => {
  await buglyService.setUserExtraData('last_action', action);
  if (params) {
    await buglyService.setUserExtraData('action_params', JSON.stringify(params));
  }
};

// 4. 性能监控（可选功能）
export const measurePerformance = async <T>(operation: () => Promise<T>, name: string): Promise<T> => {
  const start = Date.now();
  try {
    const result = await operation();
    const duration = Date.now() - start;
    await buglyService.setUserExtraData(`${name}_duration`, `${duration}ms`);
    return result;
  } catch (error) {
    const duration = Date.now() - start;
    await buglyService.reportException('Performance Error', `${name} failed after ${duration}ms`, error instanceof Error ? error.stack : String(error));
    throw error;
  }
};

// 5. 在Redux中使用示例
export const buglyReduxMiddleware = (store: any) => (next: any) => async (action: any) => {
  try {
    // 在action执行前
    const result = next(action);

    // 在action执行后
    if (action.type.includes('ERROR') || action.type.includes('FAIL')) {
      await buglyService.reportException('Redux Error', action.type, JSON.stringify(action.payload));
    }

    return result;
  } catch (error) {
    await buglyService.reportJSError(error as Error, `Redux Action: ${action.type}`);
    throw error;
  }
};
