import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { formatBalance } from '@/domains/transactions/lib/transactions';
import { Text } from '@/shared/components/AppText';
import { Avatar } from '@/shared/components/Avatar';
import { ErrorState } from '@/shared/components/ErrorState';
import { Icon } from '@/shared/components/Icon';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '@/shared/components/ScreenHeader';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { getParentDetailMeta, getParentInfo } from '@/shared/services';
import { ProfileDetailSkeleton } from '@/domains/family/screens/ChildDetail/ProfileDetailSkeleton';
import { createStyles } from '@/domains/family/screens/ChildDetail/styles';
import type { ParentDetailScreenProps } from './types';

export function ParentDetail({ navigation, route }: ParentDetailScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const headerTitle = route.params.parentName ?? '';
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [parent, meta] = await Promise.all([
      getParentInfo(),
      getParentDetailMeta(),
    ]);
    return { parent, meta };
  }, [i18n.language]);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={{ flex: 1 }}>
          {loading ? (
            <ProfileDetailSkeleton headerOffset={headerOffset} />
          ) : (
            <View style={{ paddingTop: headerOffset, flex: 1 }}>
              <ErrorState error={error} onRetry={reload} />
            </View>
          )}
        </View>
        <ScreenHeader
          title={headerTitle}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const { parent, meta } = data;
  const title = parent?.fullName ?? headerTitle;

  if (!parent) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <Text style={[styles.missing, { paddingTop: headerOffset + 20 }]}>
          Hesap bulunamadı.
        </Text>
        <ScreenHeader
          title={title}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const iban = (parent.iban ?? '').replace(/(.{4})/g, '$1 ').trim();
  const isActive = Boolean(parent.hasActiveContract);
  const balanceText =
    formatBalance(parent.totalBalance);

  function onAction(key: string) {
    if (key === 'transactions') {
      navigation.navigate('Transactions');
      return;
    }
    if (key === 'permissions') {
      navigation.navigate('Permissions', { parentId: parent.parentId });
    }
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: headerOffset + 8 },
        ]}
        scrollIndicatorInsets={{ top: headerOffset }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryInner}>
            <Avatar
              name={parent.fullName}
              size={52}
              isMember={isActive}
              online={isActive}
            />
            <View style={styles.summaryCopy}>
              <Text style={styles.iban} numberOfLines={1} ellipsizeMode="tail">
                {iban || '—'}
              </Text>
              <Text
                style={styles.balance}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {t('account.balanceLine', { amount: balanceText })}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>{t('account.settings')}</Text>
        <View style={styles.group}>
          {meta.accountActions.map((action, index) => (
            <Pressable
              key={action.key}
              accessibilityRole="button"
              onPress={() => onAction(action.key)}
              style={[
                styles.row,
                index < meta.accountActions.length - 1 && styles.rowDivider,
              ]}
            >
              <Text style={styles.rowLabel}>{action.label}</Text>
              <Icon name="chevron-right" size={22} color={colors.muted} />
            </Pressable>
          ))}
        </View>

        <Text style={styles.sectionLabel}>{t('account.financial')}</Text>
        <View style={styles.group}>
          {meta.financialActions.map(action => (
            <Pressable
              key={action.key}
              accessibilityRole="button"
              style={styles.row}
            >
              <Text style={styles.rowLabel}>{action.label}</Text>
              <Icon name="chevron-right" size={22} color={colors.muted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <ScreenHeader
        title={title}
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={t('account.closeAccount')}
          variant="dangerOutline"
          onPress={() => undefined}
        />
      </SafeAreaView>
    </View>
  );
}
