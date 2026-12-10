import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Text } from '@/shared/components/AppText';
import { createStyles } from './styles';
import type { PrimaryButtonProps } from './types';
export type { PrimaryButtonProps } from './types';

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
  style,
}: PrimaryButtonProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isDanger = variant === 'dangerOutline';
  const isOutline = variant === 'outline';
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.button,
        isDanger && styles.danger,
        isOutline && styles.outline,
        disabled && !loading && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.ink} />
      ) : (
        <Text
          style={[
            styles.label,
            isDanger && styles.dangerLabel,
            isOutline && styles.outlineLabel,
            disabled && styles.disabledLabel,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
