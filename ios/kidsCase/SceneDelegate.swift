import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import UIKit

class SceneDelegate: RCTDefaultReactNativeFactoryDelegate, UIWindowSceneDelegate {
  var window: UIWindow?
  var reactNativeFactory: RCTReactNativeFactory?
  private var splashOverlay: UIImageView?
  private var splashBase: UIImageView?
  private var hideSplashWorkItem: DispatchWorkItem?
  private var didHideInitialSplash = false

  /// Matches SplashImage edge color — never UIKit light gray.
  private static let splashBackground = UIColor(
    red: 46.0 / 255.0,
    green: 226.0 / 255.0,
    blue: 178.0 / 255.0,
    alpha: 1.0
  )

  private static let splashBaseTag = 9_301_0
  private static let splashOverlayTag = 9_301_1

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene else {
      return
    }

    dependencyProvider = RCTAppDependencyProvider()
    reactNativeFactory = RCTReactNativeFactory(delegate: self)
    window = UIWindow(windowScene: windowScene)
    window?.backgroundColor = Self.splashBackground

    #if DEBUG
    let devMenuConfiguration = RCTDevMenuConfiguration(
      devMenuEnabled: true,
      shakeGestureEnabled: true,
      keyboardShortcutsEnabled: true
    )
    reactNativeFactory?.devMenuConfiguration = devMenuConfiguration
    #endif

    observeReloads()

    reactNativeFactory?.startReactNative(
      withModuleName: "kidsCase",
      in: window,
      connectionOptions: connectionOptions
    )

    if let root = window?.rootViewController?.view {
      installSplashBase(on: root)
      attachSplashOverlay(to: root)
    }
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    RCTLinkingManager.scene(scene, openURLContexts: URLContexts)
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    RCTLinkingManager.scene(scene, continue: userActivity)
  }

  // RCTRootView is only forward-declared in React_RCTAppDelegate, so Swift cannot
  // see the superclass method — use the ObjC selector with UIView instead.
  @objc(customizeRootView:)
  func customizeRootView(_ rootView: UIView) {
    // Image first, then solid fallback — avoids a green-only frame on reload.
    installSplashBase(on: rootView)
    rootView.backgroundColor = Self.splashBackground

    // Cold start only: keep a covering overlay until JS can paint.
    // Cmd+R must not re-run the timed splash (that caused green → splash).
    if !didHideInitialSplash {
      attachSplashOverlay(to: rootView)
    }
  }

  override func bundleURL() -> URL? {
    #if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
    #else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    #endif
  }

  private func observeReloads() {
    NotificationCenter.default.addObserver(
      self,
      selector: #selector(handleReloadCommand),
      name: NSNotification.Name("RCTTriggerReloadCommandNotification"),
      object: nil
    )
  }

  @objc
  private func handleReloadCommand() {
    // Keep splash artwork under the RN surface during reload — never solid green alone.
    guard let root = window?.rootViewController?.view else { return }
    installSplashBase(on: root)
    root.backgroundColor = Self.splashBackground
  }

  private func makeSplashImageView(tag: Int) -> UIImageView {
    let imageView = UIImageView(image: UIImage(named: "SplashImage"))
    imageView.contentMode = .scaleToFill
    imageView.backgroundColor = Self.splashBackground
    imageView.translatesAutoresizingMaskIntoConstraints = false
    imageView.isUserInteractionEnabled = false
    imageView.tag = tag
    return imageView
  }

  private func pinEdges(of view: UIView, to rootView: UIView) {
    NSLayoutConstraint.activate([
      view.topAnchor.constraint(equalTo: rootView.topAnchor),
      view.leadingAnchor.constraint(equalTo: rootView.leadingAnchor),
      view.trailingAnchor.constraint(equalTo: rootView.trailingAnchor),
      view.bottomAnchor.constraint(equalTo: rootView.bottomAnchor),
    ])
  }

  /// Persistent full-screen splash art under RN content (Android windowBackground equivalent).
  private func installSplashBase(on rootView: UIView) {
    if let existing = splashBase, existing.superview === rootView {
      rootView.sendSubviewToBack(existing)
      // Paint immediately — constraints alone can leave one green frame.
      existing.frame = rootView.bounds
      return
    }

    splashBase?.removeFromSuperview()
    let imageView = makeSplashImageView(tag: Self.splashBaseTag)
    imageView.frame = rootView.bounds
    rootView.insertSubview(imageView, at: 0)
    pinEdges(of: imageView, to: rootView)
    splashBase = imageView
  }

  private func attachSplashOverlay(to rootView: UIView?) {
    guard let rootView else { return }

    if let existing = splashOverlay, existing.superview === rootView {
      rootView.bringSubviewToFront(existing)
      existing.frame = rootView.bounds
      scheduleHideSplashOverlay()
      return
    }

    splashOverlay?.removeFromSuperview()
    let imageView = makeSplashImageView(tag: Self.splashOverlayTag)
    imageView.frame = rootView.bounds
    rootView.addSubview(imageView)
    pinEdges(of: imageView, to: rootView)
    splashOverlay = imageView
    scheduleHideSplashOverlay()
  }

  private func scheduleHideSplashOverlay() {
    hideSplashWorkItem?.cancel()
    let work = DispatchWorkItem { [weak self] in
      self?.hideSplashOverlay()
    }
    hideSplashWorkItem = work
    // Keep splash until JS UI can mount — avoids gray RN root flash.
    DispatchQueue.main.asyncAfter(deadline: .now() + 4.0, execute: work)
  }

  private func hideSplashOverlay() {
    didHideInitialSplash = true
    guard let overlay = splashOverlay else { return }
    splashOverlay = nil
    overlay.removeFromSuperview()
    // Base layer stays so Cmd+R never flashes solid green / system gray.
  }

  deinit {
    NotificationCenter.default.removeObserver(self)
    hideSplashWorkItem?.cancel()
  }
}
