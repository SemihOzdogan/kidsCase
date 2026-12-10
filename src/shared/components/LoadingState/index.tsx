import React, { useMemo } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { createStyles } from './styles';
import type { LoadingStateProps } from './types';
export type { LoadingStateProps } from './types';

export function LoadingState({ style }: LoadingStateProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size="large" color={colors.textPrimary} />
    </View>
  );
}
