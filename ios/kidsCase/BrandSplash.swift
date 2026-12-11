import Foundation
import UIKit

extension Notification.Name {
  static let hideBrandSplash = Notification.Name("kidsCase.hideBrandSplash")
}

/// JS → native handoff (react-native-bootsplash style).
/// Call `NativeModules.BrandSplash.hide()` once the first real screen can paint.
@objc(BrandSplash)
class BrandSplash: NSObject {
  @objc static func requiresMainQueueSetup() -> Bool {
    true
  }

  @objc func hide() {
    DispatchQueue.main.async {
      NotificationCenter.default.post(name: .hideBrandSplash, object: nil)
    }
  }
}
