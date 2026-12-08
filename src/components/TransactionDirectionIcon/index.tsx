import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Icon } from '../Icon';

const outgoingIcon = require('../../assets/icons/outgoing.png');
const incomingIcon = require('../../assets/icons/incoming.png');
const garantiIcon = require('../../assets/icons/garanti.png');
const fastIcon = require('../../assets/icons/fast.png');
const fastIconDark = require('../../assets/icons/dark/fast.png');

export type TransactionIconKind =
  | 'incoming'
  | 'outgoing'
  | 'card'
  | 'bank'
  | 'fast';

type Props = {
  income?: boolean;
  kind?: TransactionIconKind | string | null;
  size?: number;
  style?: StyleProp<ImageStyle>;
};

export function resolveTransactionIconKind(
  kind: string | null | undefined,
  income: boolean,
): TransactionIconKind {
  if (
    kind === 'card' ||
    kind === 'incoming' ||
    kind === 'outgoing' ||
    kind === 'bank' ||
    kind === 'fast' ||
    kind === 'garanti'
  ) {
    return kind === 'garanti' ? 'bank' : kind;
  }
  return income ? 'incoming' : 'outgoing';
}

export function TransactionDirectionIcon({
  income = false,
  kind,
  size = 24,
  style,
}: Props) {
  const { colors, isDark } = useAppTheme();
  const resolved = resolveTransactionIconKind(kind, income);

  if (resolved === 'card') {
    return (
      <Icon name="credit-card" size={size - 2} color={colors.textPrimary} />
    );
  }

  const source =
    resolved === 'fast'
      ? isDark
        ? fastIconDark
        : fastIcon
      : resolved === 'bank'
        ? garantiIcon
        : resolved === 'incoming'
          ? incomingIcon
          : outgoingIcon;

  const tintMono =
    resolved === 'incoming' || resolved === 'outgoing'
      ? colors.textPrimary
      : undefined;

  return (
    <Image
      source={source}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      tintColor={tintMono}
      accessibilityIgnoresInvertColors
    />
  );
}
