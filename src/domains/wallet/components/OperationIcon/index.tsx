import React from 'react';
import { Image, View } from 'react-native';
import type { OperationKind } from '@/shared/constants/operations';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Icon, type IconName } from '@/shared/components/Icon';
import { styles } from './styles';
import type { OperationIconProps } from './types';
export type { OperationIconProps } from './types';

const ASSET_ICONS_LIGHT: Partial<
  Record<OperationKind, ReturnType<typeof require>>
> = {
  western: require('@/shared/assets/icons/wu.png'),
  fast: require('@/shared/assets/icons/fast.png'),
  family: require('@/shared/assets/icons/multitransaction.png'),
  qr: require('@/shared/assets/icons/qr.png'),
  faq: require('@/shared/assets/icons/question.png'),
};

const ASSET_ICONS_DARK: Partial<
  Record<OperationKind, ReturnType<typeof require>>
> = {
  ...ASSET_ICONS_LIGHT,
  fast: require('@/shared/assets/icons/dark/fast.png'),
};

const MATERIAL_ICONS: Partial<Record<OperationKind, IconName>> = {
  plus: 'add',
  send: 'arrow-upward',
  request: 'arrow-downward',
  payment: 'remove',
};

export function OperationIcon({ kind }: OperationIconProps) {
  const { colors, isDark } = useAppTheme();
  const asset = (isDark ? ASSET_ICONS_DARK : ASSET_ICONS_LIGHT)[kind];
  if (asset) {
    return (
      <Image
        source={asset}
        style={styles.assetIcon}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    );
  }

  const name = MATERIAL_ICONS[kind] ?? 'circle';
  return (
    <View style={styles.symbolWrap}>
      <Icon name={name} size={22} color={colors.accentTeal} />
    </View>
  );
}
