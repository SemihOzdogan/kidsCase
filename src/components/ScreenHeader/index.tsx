import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackButton } from '../BackButton';
import { Text } from '../AppText';
import { styles } from './styles';

type Props = {
  title: string;
  onBack?: () => void;
  /** Floats above scroll content with a soft translucent wash. */
  overlay?: boolean;
  /** 0–1 wash strength when overlay is enabled. */
  frostOpacity?: number;
  /** Frost tint; defaults to page gray, not pure white. */
  frostColor?: string;
};

function toRgba(hex: string, opacity: number) {
  const normalized = hex.replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map(ch => ch + ch)
          .join('')
      : normalized;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${opacity})`;
}

export function ScreenHeader({
  title,
  onBack,
  overlay = false,
  frostOpacity = 0.9,
  frostColor = '#F4F5F8',
}: Props) {
  const insets = useSafeAreaInsets();
  const frost = toRgba(frostColor, frostOpacity);

  return (
    <View
      collapsable={false}
      pointerEvents="box-none"
      style={[
        styles.root,
        overlay && styles.rootOverlay,
        {
          paddingTop: insets.top,
          backgroundColor: overlay ? frost : 'transparent',
        },
      ]}
    >
      <View style={styles.bar} pointerEvents="auto">
        {onBack ? (
          <BackButton onPress={onBack} />
        ) : (
          <View style={styles.sideSlot} />
        )}
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <View style={styles.sideSlot} />
      </View>
    </View>
  );
}
