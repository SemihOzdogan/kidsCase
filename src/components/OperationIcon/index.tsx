import React from 'react';
import { Image, View } from 'react-native';
import type { OperationKind } from '../../constants/operations';
import { colors } from '../../theme';
import { Icon, type IconName } from '../Icon';
import { styles } from './styles';

type OperationIconProps = {
  kind: OperationKind;
};

const ASSET_ICONS: Partial<
  Record<OperationKind, ReturnType<typeof require>>
> = {
  western: require('../../assets/icons/wu.png'),
  fast: require('../../assets/icons/fast.png'),
  family: require('../../assets/icons/multitransaction.png'),
  qr: require('../../assets/icons/qr.png'),
  faq: require('../../assets/icons/question.png'),
};

const MATERIAL_ICONS: Partial<Record<OperationKind, IconName>> = {
  plus: 'add',
  send: 'arrow-upward',
  request: 'arrow-downward',
  payment: 'remove',
};

export function OperationIcon({ kind }: OperationIconProps) {
  const asset = ASSET_ICONS[kind];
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
