package com.react_insight_ai

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.tencent.bugly.crashreport.CrashReport

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Packages that cannot be autolinked yet can be added manually here, for example:
          // add(MyReactNativePackage())
          add(BuglyPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()

    // TODO: 初始化Bugly崩溃监控
    // Bugly SDK 4.x 需要使用不同的初始化方法
    // CrashReport.init(this, "c60c1e1270", true)

    loadReactNative(this)
  }
}
