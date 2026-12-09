import React, { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { AppError } from '../../services/errors';
import { fonts } from '../../theme';
import { Text } from '../AppText';
import { Icon } from '../Icon';

type ErrorStateProps = {
  error?: AppError | null;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
};

export function ErrorState({
  error,
  message,
  onRetry,
  retryLabel,
}: ErrorStateProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const resolvedRetryLabel = retryLabel ?? t('common.retry');
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          paddingHorizontal: 28,
          paddingVertical: 24,
        },
        icon: {
          width: 44,
          height: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.dangerSoft,
          marginBottom: 4,
        },
        title: {
          color: colors.textPrimary,
          fontFamily: fonts.semiBold,
          fontSize: 17,
          textAlign: 'center',
        },
        message: {
          color: colors.muted,
          fontFamily: fonts.regular,
          fontSize: 14,
          lineHeight: 20,
          textAlign: 'center',
        },
        button: {
          marginTop: 10,
          minWidth: 140,
          paddingHorizontal: 18,
          paddingVertical: 12,
          borderRadius: 12,
          backgroundColor: colors.ink,
          alignItems: 'center',
        },
        buttonText: {
          color: colors.onInk,
          fontFamily: fonts.semiBold,
          fontSize: 14,
        },
      }),
    [colors],
  );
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
