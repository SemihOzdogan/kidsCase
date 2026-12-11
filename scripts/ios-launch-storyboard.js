#!/usr/bin/env node
/**
 * Per-brand launch storyboards reference SplashImage_<slug>.
 * Those PNGs are copied as LOOSE files into ios/kidsCase/LaunchImages/ (not
 * only the asset catalog) — LaunchScreen frequently fails to load catalog
 * images and then shows only the flat background color.
 */

function hexToRgb(hex) {
  const raw = String(hex || '')
    .replace('#', '')
    .trim();
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map(c => c + c)
          .join('')
      : raw;
  const n = parseInt(full, 16);
  if (Number.isNaN(n) || full.length !== 6) {
    return { r: 0.1, g: 0.1, b: 0.12 };
  }
  return {
    r: ((n >> 16) & 255) / 255,
    g: ((n >> 8) & 255) / 255,
    b: (n & 255) / 255,
  };
}

function buildLaunchStoryboard({ slug, hex }) {
  const { r, g, b } = hexToRgb(hex);
  const color = `red="${r}" green="${g}" blue="${b}" alpha="1" colorSpace="custom" customColorSpace="sRGB"`;
  const imageName = `SplashImage_${slug}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<document type="com.apple.InterfaceBuilder3.CocoaTouch.Storyboard.XIB" version="3.0" toolsVersion="21701" targetRuntime="iOS.CocoaTouch" propertyAccessControl="none" useAutolayout="YES" launchScreen="YES" useTraitCollections="YES" useSafeAreas="YES" colorMatched="YES" initialViewController="01J-lp-oVM">
    <device id="retina6_1" orientation="portrait" appearance="light"/>
    <dependencies>
        <deployment identifier="iOS"/>
        <plugIn identifier="com.apple.InterfaceBuilder.IBCocoaTouchPlugin" version="21679"/>
        <capability name="Safe area layout guides" minToolsVersion="9.0"/>
        <capability name="documents saved in the Xcode 8 format" minToolsVersion="8.0"/>
    </dependencies>
    <scenes>
        <scene sceneID="EHf-IW-A2E">
            <objects>
                <viewController id="01J-lp-oVM" sceneMemberID="viewController" userLabel="Launch-${slug}">
                    <view key="view" contentMode="scaleToFill" id="Ze5-6b-2t3" userLabel="Root-${slug}">
                        <rect key="frame" x="0.0" y="0.0" width="414" height="896"/>
                        <autoresizingMask key="autoresizingMask" widthSizable="YES" heightSizable="YES"/>
                        <subviews>
                            <imageView clipsSubviews="YES" userInteractionEnabled="NO" contentMode="scaleToFill" horizontalHuggingPriority="251" verticalHuggingPriority="251" image="${imageName}" translatesAutoresizingMaskIntoConstraints="NO" id="splash-image-view" userLabel="Splash-${slug}">
                                <rect key="frame" x="0.0" y="0.0" width="414" height="896"/>
                                <color key="backgroundColor" ${color}/>
                            </imageView>
                        </subviews>
                        <viewLayoutGuide key="safeArea" id="Bcu-3y-fUS"/>
                        <color key="backgroundColor" ${color}/>
                        <constraints>
                            <constraint firstItem="splash-image-view" firstAttribute="top" secondItem="Ze5-6b-2t3" secondAttribute="top" id="splash-top-${slug}"/>
                            <constraint firstItem="splash-image-view" firstAttribute="leading" secondItem="Ze5-6b-2t3" secondAttribute="leading" id="splash-leading-${slug}"/>
                            <constraint firstItem="splash-image-view" firstAttribute="trailing" secondItem="Ze5-6b-2t3" secondAttribute="trailing" id="splash-trailing-${slug}"/>
                            <constraint firstItem="splash-image-view" firstAttribute="bottom" secondItem="Ze5-6b-2t3" secondAttribute="bottom" id="splash-bottom-${slug}"/>
                        </constraints>
                    </view>
                </viewController>
                <placeholder placeholderIdentifier="IBFirstResponder" id="iYj-Kq-Ea1" userLabel="First Responder" sceneMemberID="firstResponder"/>
            </objects>
            <point key="canvasLocation" x="52" y="375"/>
        </scene>
    </scenes>
    <resources>
        <image name="${imageName}" width="375" height="812"/>
    </resources>
</document>
`;
}

module.exports = { buildLaunchStoryboard, hexToRgb };
