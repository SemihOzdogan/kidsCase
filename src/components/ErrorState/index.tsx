import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../AppText';
import { colors, fonts } from '../../theme';
import type { AppError } from '../../services/errors';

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
  retryLabel = 'Tekrar Dene',
}: ErrorStateProps) {
  const copy = message ?? error?.userMessage ?? 'Beklenmeyen bir hata oluştu.';

  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Text style={styles.iconText}>!</Text>
      </View>
      <Text style={styles.title}>Bir şeyler ters gitti</Text>
      <Text style={styles.message}>{copy}</Text>
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={retryLabel}
          onPress={onRetry}
          style={styles.button}
        >
          <Text style={styles.buttonText}>{retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
  iconText: {
    color: colors.danger,
    fontFamily: fonts.bold,
    fontSize: 22,
  },
  title: {
    color: colors.ink,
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
    color: colors.white,
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
});
