package com.kliq.kidsCase

import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.ViewGroup
import android.widget.FrameLayout
import android.widget.ImageView
import androidx.core.content.ContextCompat
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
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
  private val mainHandler = Handler(Looper.getMainLooper())
  private val splashTeal = Color.parseColor("#2EE2B2")
  private var didHideInitialSplash = false
  private var hideSplashScheduled = false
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
    splashScreen.setOnExitAnimationListener { provider -> provider.remove() }

    // Persistent splash artwork (iOS splashBase / window bg equivalent).
    ensureSplashArtworkFallback()

    supportFragmentManager.fragmentFactory = RNScreensFragmentFactory()
    super.onCreate(savedInstanceState)

    installSplashBase()

    // Cold start only — reload must not re-run the timed covering splash.
    if (!didHideInitialSplash) {
      showSplashOverlay()
      mainHandler.post(assertOverlayRunnable)
      scheduleHideWhenReactReady()
    }

    observeReloads()
  }

  private fun observeReloads() {
    val host = (application as? ReactApplication)?.reactHost ?: return
    val listener =
        object : ReactInstanceEventListener {
          override fun onReactContextInitialized(context: ReactContext) {
            // JS reload / new context: keep artwork under RN, never solid teal alone.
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

  /** Full-screen splash art as window/content fallback — not solid green. */
  private fun ensureSplashArtworkFallback() {
    window.setBackgroundDrawableResource(R.drawable.splash_screen)
    findViewById<ViewGroup>(android.R.id.content)?.setBackgroundResource(R.drawable.splash_screen)
  }

  private fun createSplashImageView(): ImageView =
      ImageView(this).apply {
        setImageDrawable(ContextCompat.getDrawable(this@MainActivity, R.drawable.splash))
        scaleType = ImageView.ScaleType.FIT_XY
        // Only shows if the bitmap fails to draw — never the sole visible frame.
        setBackgroundColor(splashTeal)
        importantForAccessibility = ImageView.IMPORTANT_FOR_ACCESSIBILITY_NO
      }

  /** Persistent layer under RN content (matches iOS installSplashBase). */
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
    // Base + window artwork stay so reload never flashes solid green / system gray.
    ensureSplashArtworkFallback()
    installSplashBase()
    val overlay = splashOverlay ?: return
    splashOverlay = null
    (overlay.parent as? ViewGroup)?.removeView(overlay)
  }

  override fun onDestroy() {
    hideSplashScheduled = true
    mainHandler.removeCallbacksAndMessages(null)
    reactInstanceListener?.let { listener ->
      (application as? ReactApplication)?.reactHost?.removeReactInstanceEventListener(listener)
    }
    reactInstanceListener = null
    splashOverlay = null
    splashBase = null
    super.onDestroy()
  }

  override fun getMainComponentName(): String = "kidsCase"

  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)
}
