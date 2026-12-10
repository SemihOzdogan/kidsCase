import React from 'react';
import { Image } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Icon } from '@/shared/components/Icon';
import type { TransactionIconKind, TransactionDirectionIconProps } from './types';
export type { TransactionIconKind, TransactionDirectionIconProps } from './types';

const outgoingIcon = require('@/shared/assets/icons/outgoing.png');
const incomingIcon = require('@/shared/assets/icons/incoming.png');
const garantiIcon = require('@/shared/assets/icons/garanti.png');
const fastIcon = require('@/shared/assets/icons/fast.png');
const fastIconDark = require('@/shared/assets/icons/dark/fast.png');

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
}: TransactionDirectionIconProps) {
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
