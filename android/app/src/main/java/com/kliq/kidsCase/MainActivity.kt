package com.kliq.kidsCase

import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import androidx.core.content.ContextCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.splashscreen.SplashScreenViewProvider
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.ReactApplication
import com.facebook.react.ReactInstanceEventListener
import com.facebook.react.bridge.ReactContext
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import com.swmansion.rnscreens.fragment.restoration.RNScreensFragmentFactory

class MainActivity : ReactActivity() {

  private var splashOverlay: ImageView? = null
  private var splashBase: ImageView? = null
  private var systemSplashProvider: SplashScreenViewProvider? = null
  private val mainHandler = Handler(Looper.getMainLooper())
  private var didHideInitialSplash = false
  private var hideSplashScheduled = false
  private var keepSystemSplash = true
  private var reactInstanceListener: ReactInstanceEventListener? = null

  private val assertOverlayRunnable =
      object : Runnable {
        override fun run() {
          if (hideSplashScheduled || didHideInitialSplash || isFinishing || isDestroyed) return
          showSplashOverlay()
          mainHandler.postDelayed(this, 160)
        }
      }

  override fun onCreate(savedInstanceState: Bundle?) {
    val splashScreen = installSplashScreen()
    splashScreen.setKeepOnScreenCondition { keepSystemSplash }
    // Replace the OS splash (solid color) with full-bleed artwork and keep it
    // until React is ready — do not leave a blank brand-color screen visible.
    splashScreen.setOnExitAnimationListener { provider ->
      systemSplashProvider = provider
      applyFullBleedToSystemSplash(provider)
      if (!didHideInitialSplash) {
        showSplashOverlay()
      }
      // Intentionally do not call provider.remove() here.
    }

    ensureSplashArtworkFallback()

    supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
    super.onCreate(savedInstanceState)

    ensureSplashArtworkFallback()
    installSplashBase()

    if (!didHideInitialSplash) {
      showSplashOverlay()
      mainHandler.post(assertOverlayRunnable)
      scheduleHideWhenReactReady()
    }

    // Reveal Activity window; exit listener paints full splash onto the OS splash view.
    keepSystemSplash = false

    observeReloads()
  }

  private fun applyFullBleedToSystemSplash(provider: SplashScreenViewProvider) {
    provider.iconView.visibility = View.INVISIBLE
    provider.iconView.alpha = 0f
    val host = provider.view
    host.setBackgroundColor(Color.TRANSPARENT)
    host.background = ContextCompat.getDrawable(this, R.drawable.splash_screen)
    if (host is ViewGroup) {
      val existing =
          (0 until host.childCount)
              .map { host.getChildAt(it) }
              .firstOrNull { it.tag == FULL_BLEED_TAG }
      if (existing != null) {
        existing.bringToFront()
        return
      }
      val image =
          createSplashImageView().apply {
            tag = FULL_BLEED_TAG
            elevation = 10_000f
            translationZ = 10_000f
          }
      host.addView(
          image,
          ViewGroup.LayoutParams(
              ViewGroup.LayoutParams.MATCH_PARENT,
              ViewGroup.LayoutParams.MATCH_PARENT,
          ),
      )
    }
  }

  private fun observeReloads() {
    val host = (application as? ReactApplication)?.reactHost ?: return
    val listener =
        object : ReactInstanceEventListener {
          override fun onReactContextInitialized(context: ReactContext) {
            mainHandler.post {
              if (isFinishing || isDestroyed) return@post
              ensureSplashArtworkFallback()
              installSplashBase()
            }
          }
        }
    host.addReactInstanceEventListener(listener)
    reactInstanceListener = listener
  }

  private fun ensureSplashArtworkFallback() {
    window.setBackgroundDrawableResource(R.drawable.splash_screen)
    findViewById<ViewGroup>(android.R.id.content)?.setBackgroundResource(R.drawable.splash_screen)
  }

  private fun createSplashImageView(): ImageView =
      ImageView(this).apply {
        setImageDrawable(ContextCompat.getDrawable(this@MainActivity, R.drawable.splash))
        scaleType = ImageView.ScaleType.FIT_XY
        setBackgroundColor(Color.TRANSPARENT)
        importantForAccessibility = ImageView.IMPORTANT_FOR_ACCESSIBILITY_NO
      }

  private fun installSplashBase() {
    val decor = window.decorView as? ViewGroup ?: return
    val existing = splashBase
    if (existing != null && existing.parent === decor) {
      decor.removeView(existing)
      decor.addView(
          existing,
          0,
          FrameLayout.LayoutParams(
              FrameLayout.LayoutParams.MATCH_PARENT,
              FrameLayout.LayoutParams.MATCH_PARENT,
          ),
      )
      return
    }
    existing?.let { (it.parent as? ViewGroup)?.removeView(it) }

    val view =
        createSplashImageView().apply {
          elevation = 0f
          translationZ = 0f
        }
    decor.addView(
        view,
        0,
        FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT,
        ),
    )
    splashBase = view
  }

  private fun showSplashOverlay() {
    if (didHideInitialSplash) return
    val decor = window.decorView as? ViewGroup ?: return
    val existing = splashOverlay
    if (existing != null && existing.parent === decor) {
      existing.bringToFront()
      return
    }
    existing?.let { (it.parent as? ViewGroup)?.removeView(it) }

    val view =
        createSplashImageView().apply {
          elevation = 10_000f
          translationZ = 10_000f
        }
    decor.addView(
        view,
        FrameLayout.LayoutParams(
            FrameLayout.LayoutParams.MATCH_PARENT,
            FrameLayout.LayoutParams.MATCH_PARENT,
        ),
    )
    splashOverlay = view
    view.bringToFront()
  }

  private fun scheduleHideWhenReactReady() {
    val startedAt = System.currentTimeMillis()
    var reactReadyAt = 0L
    val hideWhenReady =
        object : Runnable {
          override fun run() {
            if (isFinishing || isDestroyed || didHideInitialSplash) return
            val reactReady =
                (application as? ReactApplication)?.reactHost?.currentReactContext != null
            val now = System.currentTimeMillis()
            if (reactReady && reactReadyAt == 0L) {
              reactReadyAt = now
            }
            val readyForUi = reactReadyAt > 0L && now - reactReadyAt >= 4500
            if (readyForUi || now - startedAt >= 25000) {
              hideSplashOverlay()
              return
            }
            mainHandler.postDelayed(this, 100)
          }
        }
    mainHandler.postDelayed(hideWhenReady, 200)
  }

  private fun hideSplashOverlay() {
    didHideInitialSplash = true
    hideSplashScheduled = true
    mainHandler.removeCallbacks(assertOverlayRunnable)
    ensureSplashArtworkFallback()
    installSplashBase()
    val overlay = splashOverlay
    splashOverlay = null
    overlay?.let { (it.parent as? ViewGroup)?.removeView(it) }
    systemSplashProvider?.remove()
    systemSplashProvider = null
  }

  override fun onDestroy() {
    hideSplashScheduled = true
    keepSystemSplash = false
    mainHandler.removeCallbacksAndMessages(null)
    reactInstanceListener?.let { listener ->
      (application as? ReactApplication)?.reactHost?.removeReactInstanceEventListener(listener)
    }
    reactInstanceListener = null
    systemSplashProvider?.remove()
    systemSplashProvider = null
    splashOverlay = null
    splashBase = null
    super.onDestroy()
  }

  override fun getMainComponentName(): String = "kidsCase"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  companion object {
    private const val FULL_BLEED_TAG = "kidsCase.fullBleedSplash"
  }
}
