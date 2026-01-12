//
//  BuglyModule.m
//  react_insight_AI
//
//  Created by Claude Code on 2026-01-07.
//

#import "BuglyModule.h"
#import <Bugly/Bugly.h>

@implementation BuglyModule

RCT_EXPORT_MODULE();

/**
 * 设置用户ID
 */
RCT_EXPORT_METHOD(setUserIdentifier:(NSString *)userId
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    [Bugly setUserIdentifier:userId];
    resolve(nil);
  } @catch (NSException *exception) {
    reject(@"SET_USER_ID_ERROR", exception.reason, nil);
  }
}

/**
 * 设置用户自定义数据
 */
RCT_EXPORT_METHOD(setUserExtraData:(NSString *)key
                  value:(NSString *)value
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    [Bugly setUserValue:value forKey:key];
    resolve(nil);
  } @catch (NSException *exception) {
    reject(@"SET_USER_DATA_ERROR", exception.reason, nil);
  }
}

/**
 * 设置标签
 */
RCT_EXPORT_METHOD(setTag:(NSInteger)tag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    [Bugly setTag:tag];
    NSDictionary *result = @{@"tag": @(tag)};
    resolve(result);
  } @catch (NSException *exception) {
    reject(@"SET_TAG_ERROR", exception.reason, nil);
  }
}

/**
 * 获取标签
 */
RCT_EXPORT_METHOD(getTag:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    NSInteger tag = [Bugly tag];
    NSDictionary *result = @{@"tag": @(tag)};
    resolve(result);
  } @catch (NSException *exception) {
    reject(@"GET_TAG_ERROR", exception.reason, nil);
  }
}

/**
 * 设置应用版本
 */
RCT_EXPORT_METHOD(setAppVersion:(NSString *)version
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    [Bugly setAppVersion:version];
    resolve(nil);
  } @catch (NSException *exception) {
    reject(@"SET_APP_VERSION_ERROR", exception.reason, nil);
  }
}

/**
 * 测试崩溃上报
 */
RCT_EXPORT_METHOD(testException:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    // 抛出一个异常来测试Bugly是否正常工作
    NSException *exception = [NSException exceptionWithName:@"TestException"
                                                     reason:@"This is a test exception from React Native"
                                                   userInfo:nil];
    @throw exception;
  } @catch (NSException *exception) {
    // 上报异常到Bugly
    [Bugly reportException:exception];
    resolve(@"Exception sent to Bugly");
  }
}

/**
 * 上报自定义异常
 */
RCT_EXPORT_METHOD(reportException:(NSString *)category
                  message:(NSString *)message
                  stack:(NSString *)stack
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    NSString *reason = [NSString stringWithFormat:@"%@: %@\n%@", category, message, stack];
    NSException *exception = [NSException exceptionWithName:@"CustomException"
                                                     reason:reason
                                                   userInfo:nil];
    [Bugly reportException:exception];
    resolve(@"Custom exception sent to Bugly");
  } @catch (NSException *exception) {
    reject(@"REPORT_EXCEPTION_ERROR", exception.reason, nil);
  }
}

/**
 * 获取Bugly SDK版本
 */
RCT_EXPORT_METHOD(getSDKVersion:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  @try {
    NSDictionary *result = @{@"version": @"2.0.0"}; // Bugly SDK版本
    resolve(result);
  } @catch (NSException *exception) {
    reject(@"GET_SDK_VERSION_ERROR", exception.reason, nil);
  }
}

@end
