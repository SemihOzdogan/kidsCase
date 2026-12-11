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

  /// Per-brand asset (SplashImage_acme / SplashImage_kliq). Unique names avoid
  /// iOS launch-snapshot cross-brand pollution.
  private static let splashImageName: String = {
    if let name = Bundle.main.object(forInfoDictionaryKey: "BrandSplashImage") as? String,
      !name.isEmpty,
      !name.contains("$(")
    {
      return name
    }
    if let brand = Bundle.main.object(forInfoDictionaryKey: "AppBrand") as? String,
      !brand.isEmpty,
      !brand.contains("$(")
    {
      return "SplashImage_\(brand)"
    }
    return "SplashImage"
  }()

  /// Letterbox only — never the primary splash surface.
  private static let letterboxColor: UIColor = {
    if let hex = Bundle.main.object(forInfoDictionaryKey: "BrandSplashBackground") as? String,
      let color = UIColor(brandHex: hex)
    {
      return color
    }
    return .black
  }()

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

    #if DEBUG
    let devMenuConfiguration = RCTDevMenuConfiguration(
      devMenuEnabled: true,
      shakeGestureEnabled: true,
      keyboardShortcutsEnabled: true
    )
    reactNativeFactory?.devMenuConfiguration = devMenuConfiguration
    #endif

    observeReloads()
    observeHideFromJS()

    // Professional contract: first pixel after LaunchScreen is the splash IMAGE,
    // not a flat brand color. Color is letterbox under the bitmap only.
    if let window {
      let boot = makeSplashImageView(tag: Self.splashOverlayTag)
      boot.frame = window.bounds
      boot.autoresizingMask = [.flexibleWidth, .flexibleHeight]
      window.backgroundColor = .black
      window.addSubview(boot)
      splashOverlay = boot
      window.makeKeyAndVisible()
    }

    reactNativeFactory?.startReactNative(
      withModuleName: "kidsCase",
      in: window,
      connectionOptions: connectionOptions
    )

    if let root = window?.rootViewController?.view {
      installSplashBase(on: root)
      attachSplashOverlay(to: root)
    }

    // Safety net if JS never calls hide (e.g. early crash). Prefer BrandSplash.hide().
    scheduleFallbackHide()
  }

  func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
    RCTLinkingManager.scene(scene, openURLContexts: URLContexts)
  }

  func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
    RCTLinkingManager.scene(scene, continue: userActivity)
  }

  @objc(customizeRootView:)
  func customizeRootView(_ rootView: UIView) {
    installSplashBase(on: rootView)
    // Black under RN — splash image covers it. Never mint/orange as a screen.
    rootView.backgroundColor = .black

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

  private func observeHideFromJS() {
    NotificationCenter.default.addObserver(
      self,
      selector: #selector(handleHideFromJS),
      name: .hideBrandSplash,
      object: nil
    )
  }

  @objc
  private func handleHideFromJS() {
    hideSplashOverlay()
  }

  @objc
  private func handleReloadCommand() {
    guard let root = window?.rootViewController?.view else { return }
    installSplashBase(on: root)
    root.backgroundColor = .black
  }

  private static func loadSplashUIImage() -> UIImage? {
    // Loose LaunchImages/*.png first — catalog-only images often fail on
    // LaunchScreen, leaving a blank brand-color screen (no logo).
    let candidates = [splashImageName, "SplashImage"]
    var seen = Set<String>()
    for name in candidates where seen.insert(name).inserted {
      if let path = Bundle.main.path(forResource: name, ofType: "png"),
        let image = UIImage(contentsOfFile: path)
      {
        return image
      }
      if let image = UIImage(named: name) {
        return image
      }
    }
    return nil
  }

  private func makeSplashImageView(tag: Int) -> UIImageView {
    let image = Self.loadSplashUIImage()
    let imageView = UIImageView(image: image)
    imageView.contentMode = .scaleToFill
    // Letterbox under the bitmap only — never a standalone brand-color splash.
    imageView.backgroundColor = image == nil ? .black : Self.letterboxColor
    imageView.translatesAutoresizingMaskIntoConstraints = true
    imageView.isUserInteractionEnabled = false
    imageView.tag = tag
    imageView.accessibilityIdentifier = "brand-splash-\(Self.splashImageName)"
    return imageView
  }

  private func pinEdges(of view: UIView, to rootView: UIView) {
    view.translatesAutoresizingMaskIntoConstraints = false
    NSLayoutConstraint.activate([
      view.topAnchor.constraint(equalTo: rootView.topAnchor),
      view.leadingAnchor.constraint(equalTo: rootView.leadingAnchor),
      view.trailingAnchor.constraint(equalTo: rootView.trailingAnchor),
      view.bottomAnchor.constraint(equalTo: rootView.bottomAnchor),
    ])
  }

  private func installSplashBase(on rootView: UIView) {
    if let existing = splashBase, existing.superview === rootView {
      rootView.sendSubviewToBack(existing)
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
      return
    }

    // Reparent without a gap frame (removing first caused solid-color flashes).
    let previous = splashOverlay
    let imageView = makeSplashImageView(tag: Self.splashOverlayTag)
    imageView.frame = rootView.bounds
    rootView.addSubview(imageView)
    pinEdges(of: imageView, to: rootView)
    splashOverlay = imageView
    if previous !== imageView {
      previous?.removeFromSuperview()
    }
  }

  private func scheduleFallbackHide() {
    hideSplashWorkItem?.cancel()
    let work = DispatchWorkItem { [weak self] in
      self?.hideSplashOverlay()
    }
    hideSplashWorkItem = work
    DispatchQueue.main.asyncAfter(deadline: .now() + 12.0, execute: work)
  }

  private func hideSplashOverlay() {
    guard !didHideInitialSplash else { return }
    didHideInitialSplash = true
    hideSplashWorkItem?.cancel()
    hideSplashWorkItem = nil
    guard let overlay = splashOverlay else { return }
    splashOverlay = nil
    UIView.transition(
      with: overlay,
      duration: 0.2,
      options: .transitionCrossDissolve,
      animations: { overlay.alpha = 0 },
      completion: { _ in overlay.removeFromSuperview() }
    )
  }

  deinit {
    NotificationCenter.default.removeObserver(self)
    hideSplashWorkItem?.cancel()
  }
}

private extension UIColor {
  convenience init?(brandHex: String) {
    var hex = brandHex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
    if hex.count == 3 {
      hex = hex.map { "\($0)\($0)" }.joined()
    }
    guard hex.count == 6, let value = Int(hex, radix: 16) else {
      return nil
    }
    self.init(
      red: CGFloat((value >> 16) & 0xFF) / 255.0,
      green: CGFloat((value >> 8) & 0xFF) / 255.0,
      blue: CGFloat(value & 0xFF) / 255.0,
      alpha: 1.0
    )
  }
}
