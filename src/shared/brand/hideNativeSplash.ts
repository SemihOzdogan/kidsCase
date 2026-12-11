import { NativeModules, Platform } from 'react-native';

type BrandSplashModule = {
  hide?: () => void;
};

/**
 * Dismiss the native full-bleed splash once the first JS screen can paint.
 * Mirrors react-native-bootsplash's hide() — LaunchScreen → native image → UI.
 */
export function hideNativeSplash() {
  if (Platform.OS !== 'ios') {
    return;
  }
  const mod = NativeModules.BrandSplash as BrandSplashModule | undefined;
  mod?.hide?.();
}
