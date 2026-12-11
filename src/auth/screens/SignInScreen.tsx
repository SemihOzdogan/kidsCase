import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DEMO_ACCOUNTS } from '@/auth/demoAccounts';
import { useAuthStore } from '@/auth/store/store';
import { Text } from '@/shared/components/AppText';
import { Icon } from '@/shared/components/Icon';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';

export function SignInScreen() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const signIn = useAuthStore(s => s.signIn);
  const [busyEmail, setBusyEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn(email: string) {
    setBusyEmail(email);
    setError(null);
    try {
      await signIn(email);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('errors.unexpected'),
      );
    } finally {
      setBusyEmail(null);
    }
  }

  return (
    <View style={styles.root}>
      <View
        style={[
          styles.hero,
          { paddingTop: insets.top + 36, paddingBottom: 36 },
        ]}
      >
        <View style={styles.brandMark}>
          <Icon name="account-balance-wallet" size={28} color={colors.green} />
        </View>
        <Text style={styles.brand}>{t('auth.brand')}</Text>
        <Text style={styles.heroTitle}>{t('auth.welcomeTitle')}</Text>
        <Text style={styles.heroCopy}>{t('auth.welcomeCopy')}</Text>
      </View>

      <View
        style={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 16) + 12 },
        ]}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('auth.chooseAccount')}</Text>
          <Text style={styles.cardCopy}>{t('auth.chooseAccountCopy')}</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.accountList}>
            {DEMO_ACCOUNTS.map((account, index) => {
              const busy = busyEmail === account.email;
              const disabled = busyEmail != null;
              return (
                <Pressable
                  key={account.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${account.label}, ${account.tenantHint}`}
                  accessibilityState={{ disabled, busy }}
                  disabled={disabled}
                  onPress={() => {
                    handleSignIn(account.email);
                  }}
                  style={({ pressed }) => [
                    styles.accountRow,
                    index < DEMO_ACCOUNTS.length - 1
                      ? styles.accountRowDivider
                      : null,
                    pressed && !disabled ? styles.accountRowPressed : null,
                    disabled && !busy ? styles.accountRowDisabled : null,
                  ]}
                >
                  <View style={styles.accountCopy}>
                    <Text style={styles.accountName}>{account.label}</Text>
                    <Text style={styles.accountEmail}>{account.email}</Text>
                    <Text style={styles.accountTenant}>
                      {account.tenantHint}
                    </Text>
                  </View>
                  <Text style={styles.accountCta}>
                    {busy ? t('auth.signingIn') : t('auth.signIn')}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.pageAlt,
    },
    hero: {
      backgroundColor: colors.ink,
      paddingHorizontal: 24,
      gap: 10,
    },
    brandMark: {
      width: 52,
      height: 52,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: 'rgba(255,255,255,0.18)',
      marginBottom: 6,
    },
    brand: {
      color: colors.green,
      fontSize: 13,
      fontWeight: '800',
      letterSpacing: 0.8,
      textTransform: 'uppercase',
    },
    heroTitle: {
      color: colors.onInk,
      fontSize: 30,
      fontWeight: '800',
      lineHeight: 36,
    },
    heroCopy: {
      color: 'rgba(255,255,255,0.72)',
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 22,
      maxWidth: 320,
    },
    body: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 20,
      justifyContent: 'flex-start',
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: 24,
      padding: 20,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.cardShadow,
      shadowOpacity: 0.08,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '800',
    },
    cardCopy: {
      color: colors.muted,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
      marginBottom: 4,
    },
    error: {
      color: colors.danger,
      fontSize: 13,
      fontWeight: '600',
    },
    accountList: {
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
      backgroundColor: colors.pageAlt,
    },
    accountRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      paddingVertical: 14,
    },
    accountRowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
    accountRowPressed: {
      backgroundColor: colors.mintSoft,
    },
    accountRowDisabled: {
      opacity: 0.55,
    },
    accountCopy: {
      flex: 1,
      gap: 2,
    },
    accountName: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '800',
    },
    accountEmail: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '500',
    },
    accountTenant: {
      color: colors.darkGreen,
      fontSize: 12,
      fontWeight: '700',
      marginTop: 2,
    },
    accountCta: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: '800',
    },
  });
}
