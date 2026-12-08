import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { colors } from '../../theme';
import { Icon } from '../Icon';

const outgoingIcon = require('../../assets/icons/outgoing.png');
const incomingIcon = require('../../assets/icons/incoming.png');
const garantiIcon = require('../../assets/icons/garanti.png');

export type TransactionIconKind = 'incoming' | 'outgoing' | 'card' | 'bank';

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
  const resolved = resolveTransactionIconKind(kind, income);

  if (resolved === 'card') {
    return <Icon name="credit-card" size={size - 2} color={colors.ink} />;
  }

  const source =
    resolved === 'bank'
      ? garantiIcon
      : resolved === 'incoming'
        ? incomingIcon
        : outgoingIcon;

  return (
    <Image
      source={source}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
