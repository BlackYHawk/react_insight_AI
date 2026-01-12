package com.react_insight_ai

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.WritableNativeMap
import com.tencent.bugly.crashreport.CrashReport

/**
 * Bugly原生模块 - 用于React Native调用Bugly功能
 */
class BuglyModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String {
    return "BuglyModule"
  }

  /**
   * 设置用户ID
   */
  @ReactMethod
  fun setUserIdentifier(userId: String, promise: Promise) {
    try {
      CrashReport.setUserId(userId)
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("SET_USER_ID_ERROR", e.message, e)
    }
  }

  /**
   * 设置用户自定义数据
   */
  @ReactMethod
  fun setUserExtraData(key: String, value: String, promise: Promise) {
    try {
      CrashReport.putUserData(reactApplicationContext, key, value)
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("SET_USER_DATA_ERROR", e.message, e)
    }
  }

  /**
   * 设置标签
   * 注意：Bugly SDK 4.x 版本中 setTag/getTag 方法已移除
   */
  @ReactMethod
  fun setTag(tag: Int, promise: Promise) {
    try {
      // Bugly SDK 4.x 版本不支持此方法
      promise.reject("UNSUPPORTED_OPERATION", "setTag is not supported in Bugly SDK 4.x")
    } catch (e: Exception) {
      promise.reject("SET_TAG_ERROR", e.message, e)
    }
  }

  /**
   * 获取标签
   * 注意：Bugly SDK 4.x 版本中 setTag/getTag 方法已移除
   */
  @ReactMethod
  fun getTag(promise: Promise) {
    try {
      // Bugly SDK 4.x 版本不支持此方法
      promise.reject("UNSUPPORTED_OPERATION", "getTag is not supported in Bugly SDK 4.x")
    } catch (e: Exception) {
      promise.reject("GET_TAG_ERROR", e.message, e)
    }
  }

  /**
   * 设置应用版本
   */
  @ReactMethod
  fun setAppVersion(version: String, promise: Promise) {
    try {
      CrashReport.setAppVersion(reactApplicationContext, version)
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("SET_APP_VERSION_ERROR", e.message, e)
    }
  }

  /**
   * 测试崩溃上报
   */
  @ReactMethod
  fun testException(promise: Promise) {
    try {
      // 抛出一个异常来测试Bugly是否正常工作
      throw RuntimeException("This is a test exception from React Native")
    } catch (e: Exception) {
      // 上报异常到Bugly
      val extraInfo = hashMapOf<String, String>()
      CrashReport.postException(1001, "JavaScript", e.message ?: "Unknown error", e.stackTraceToString(), extraInfo)
      promise.resolve("Exception sent to Bugly")
    }
  }

  /**
   * 上报自定义异常
   */
  @ReactMethod
  fun reportException(category: String, message: String, stack: String, promise: Promise) {
    try {
      // 上报自定义异常到Bugly
      val extraInfo = hashMapOf<String, String>()
      CrashReport.postException(1002, category, message, stack, extraInfo)
      promise.resolve("Custom exception sent to Bugly")
    } catch (e: Exception) {
      promise.reject("REPORT_EXCEPTION_ERROR", e.message, e)
    }
  }

  /**
   * 获取Bugly SDK版本
   */
  @ReactMethod
  fun getSDKVersion(promise: Promise) {
    try {
      val result = WritableNativeMap()
      result.putString("version", "2.0.0") // Bugly SDK版本
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("GET_SDK_VERSION_ERROR", e.message, e)
    }
  }

  override fun getConstants(): Map<String, Any> {
    val constants = HashMap<String, Any>()
    constants["VERSION"] = "1.0.0"
    return constants
  }
}
