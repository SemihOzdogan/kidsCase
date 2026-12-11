package com.kliq.kidsCase

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule

/**
 * Exposes the Gradle flavor BRAND_ID to JS as a synchronous NativeModule constant.
 * Native build is the source of truth for the active brand.
 */
class BrandConfigModule(
  reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = NAME

  override fun getConstants(): Map<String, Any> =
      mapOf(
          "brandId" to BuildConfig.BRAND_ID,
      )

  companion object {
    const val NAME = "BrandConfig"
  }
}
