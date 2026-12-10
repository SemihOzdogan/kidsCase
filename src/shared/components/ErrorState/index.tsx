import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Text } from '@/shared/components/AppText';
import { Icon } from '@/shared/components/Icon';
import { createStyles } from './styles';
import type { ErrorStateProps } from './types';
export type { ErrorStateProps } from './types';

export function ErrorState({
  error,
  message,
  onRetry,
  retryLabel,
}: ErrorStateProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const resolvedRetryLabel = retryLabel ?? t('common.retry');
  const styles = useMemo(() => createStyles(colors), [colors]);
  const copy = message ?? error?.userMessage ?? t('errors.unexpected');

  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Icon name="error-outline" size={24} color={colors.danger} />
      </View>
      <Text style={styles.title}>{t('errors.title')}</Text>
      <Text style={styles.message}>{copy}</Text>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={resolvedRetryLabel}
          onPress={onRetry}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{resolvedRetryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
