import React, { useMemo, type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../hooks/useAppTheme';
import { BackButton } from '../BackButton';
import { Text } from '../AppText';
import { createStyles } from './styles';

/** Matches ScreenHeader bar minHeight — use for overlay content padding. */
export const HEADER_BAR_HEIGHT = 52;

/** Frosted floating header used on Kliq Ailem flow screens. */
export const OVERLAY_HEADER_PROPS = {
  overlay: true,
  frostOpacity: 0.9,
} as const;

type Props = {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  overlay?: boolean;
  frostOpacity?: number;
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
  right,
  overlay = false,
  frostOpacity = 0.9,
  frostColor,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const frost = toRgba(frostColor ?? colors.pageAlt, frostOpacity);
  const dynamicStyle = {
    paddingTop: insets.top,
    backgroundColor: overlay ? frost : 'transparent',
  };

  return (
    <View
      collapsable={false}
      pointerEvents="box-none"
      style={[styles.root, overlay && styles.rootOverlay, dynamicStyle]}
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
        <View style={styles.sideSlot}>{right}</View>
      </View>
    </View>
  );
}
