import React, { useMemo, useState } from 'react';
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
import { AppModal } from '@/shared/components/AppModal';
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
import {
  closeChildAccount,
  getChildAccountCloseBlockReason,
  getChildById,
  getChildDetailMeta,
  reopenChildAccount,
} from '@/shared/services';
import { selectChildrenRevision, useChildrenStore } from '@/shared/store';
import { ProfileDetailSkeleton } from './ProfileDetailSkeleton';
import { createStyles } from './styles';
import type { ChildDetailScreenProps, DetailModal } from './types';

function blockedCloseMessage(balance: number, blockedAmount: number): string {
  const parts: string[] = [];
  if (balance > 0) {
    parts.push(`${formatBalance(balance)} bakiye`);
  }
  if (blockedAmount > 0) {
    parts.push(`${formatBalance(blockedAmount)} bloke tutar`);
  }

  const fundsText =
    parts.length > 0
      ? `Hesapta ${parts.join(' ve ')} bulunmaktadır.`
      : 'Hesapta kapatmaya engel tutar bulunmaktadır.';

  return `${fundsText} Hesabı kapatmak için bakiyeyi aktarmanız ve bloke tutarların çözülmesini beklemeniz gerekir.`;
}

export function ChildDetail({ navigation, route }: ChildDetailScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childId = route.params.childId;
  const headerTitle = route.params.childName ?? '';
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const [detailModal, setDetailModal] = useState<DetailModal>(null);
  const [closing, setClosing] = useState(false);
  const [reopening, setReopening] = useState(false);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [child, meta] = await Promise.all([
      getChildById(childId),
      getChildDetailMeta(),
    ]);
    return { child, meta };
  }, [childId, childrenRevision, i18n.language]);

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

  const { child, meta } = data;
  const title = child?.fullName ?? headerTitle;

  if (!child) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <Text style={[styles.missing, { paddingTop: headerOffset + 20 }]}>
          Çocuk bulunamadı.
        </Text>
        <ScreenHeader
          title={title}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const isClosed = child.status === 'CLOSED';
  const iban = child.account.iban.replace(/(.{4})/g, '$1 ').trim();
  const accountActions = meta.accountActions;
  const closeBlockReason = getChildAccountCloseBlockReason(child);

  function onAction(key: string) {
    if (isClosed) {
      return;
    }
    if (key === 'transactions') {
      navigation.navigate('ChildTransactions', { childId });
      return;
    }
    if (key === 'permissions') {
      navigation.navigate('Permissions', { childId });
    }
  }

  function onPressCloseAccount() {
    if (closeBlockReason === 'ALREADY_CLOSED') {
      return;
    }
    if (closeBlockReason) {
      setDetailModal('blockedClose');
      return;
    }
    setDetailModal('confirmClose');
  }

  async function confirmCloseAccount() {
    if (closing) {
      return;
    }
    setClosing(true);
    try {
      const result = await closeChildAccount(childId);
      if (result.status === 'blocked') {
        setDetailModal(
          result.reason === 'ALREADY_CLOSED' ? null : 'blockedClose',
        );
        return;
      }
      setDetailModal(null);
      navigation.goBack();
    } finally {
      setClosing(false);
    }
  }

  async function confirmReopenAccount() {
    if (reopening) {
      return;
    }
    setReopening(true);
    try {
      const reopened = await reopenChildAccount(childId);
      if (!reopened) {
        return;
      }
      setDetailModal(null);
      navigation.goBack();
    } finally {
      setReopening(false);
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
              name={child.fullName}
              uri={child.avatarUrl}
              size={52}
              isMember={child.status === 'ACTIVE'}
              online={child.status === 'ACTIVE'}
            />
            <View style={styles.summaryCopy}>
              {isClosed ? (
                <>
                  <Text style={styles.iban} numberOfLines={1} ellipsizeMode="tail">
                    {t('family.accountClosed')}
                  </Text>
                  <Text
                    style={styles.balance}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {t('account.membershipContinues')}
                  </Text>
                </>
              ) : (
                <>
                  <Text style={styles.iban} numberOfLines={1} ellipsizeMode="tail">
                    {iban}
                  </Text>
                  <Text
                    style={styles.balance}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {t('account.balanceLine', {
                      amount: formatBalance(child.account.balance),
                    })}
                  </Text>
                </>
              )}
            </View>
          </View>
        </View>

        {!isClosed ? (
          <>
            <Text style={styles.sectionLabel}>{t('account.settings')}</Text>
            <View style={styles.group}>
              {accountActions.map((action, index) => (
                <Pressable
                  key={action.key}
                  accessibilityRole="button"
                  onPress={() => onAction(action.key)}
                  style={[
                    styles.row,
                    index < accountActions.length - 1 && styles.rowDivider,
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
          </>
        ) : (
          <View style={styles.group}>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>{t('account.closedHint')}</Text>
            </View>
          </View>
        )}
      </ScrollView>
      <ScreenHeader
        title={title}
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        {isClosed ? (
          <PrimaryButton
            label={t('account.openNewAccount')}
            onPress={() => setDetailModal('confirmReopen')}
          />
        ) : (
          <PrimaryButton
            label={t('account.closeAccount')}
            variant="dangerOutline"
            onPress={onPressCloseAccount}
          />
        )}
      </SafeAreaView>

      <AppModal
        visible={detailModal === 'confirmClose'}
        variant="confirm"
        title="Hesap kapatılsın mı?"
        message={`${child.fullName} hesabı kapatılacak. Aile üyeliği devam eder; kart ve hesap kullanımı sonlanır.`}
        primaryLabel={t('account.closeAccount')}
        primaryLoading={closing}
        onPrimary={() => {
          confirmCloseAccount();
        }}
        secondaryLabel={t('common.cancel')}
        onSecondary={() => {
          if (!closing) {
            setDetailModal(null);
          }
        }}
        onRequestClose={() => {
          if (!closing) {
            setDetailModal(null);
          }
        }}
      />

      <AppModal
        visible={detailModal === 'blockedClose'}
        variant="error"
        title={t('account.cannotCloseTitle')}
        message={blockedCloseMessage(
          child.account.balance,
          child.account.blockedAmount,
        )}
        primaryLabel={t('common.understood')}
        onPrimary={() => setDetailModal(null)}
        onRequestClose={() => setDetailModal(null)}
      />

      <AppModal
        visible={detailModal === 'confirmReopen'}
        variant="confirm"
        title="Yeni hesap açılsın mı?"
        message={`${child.fullName} için yeni bir Kliq Kids hesabı açılacak. Eski hesap geri açılmaz.`}
        primaryLabel={t('account.openAccount')}
        primaryLoading={reopening}
        onPrimary={() => {
          confirmReopenAccount();
        }}
        secondaryLabel={t('common.cancel')}
        onSecondary={() => {
          if (!reopening) {
            setDetailModal(null);
          }
        }}
        onRequestClose={() => {
          if (!reopening) {
            setDetailModal(null);
          }
        }}
      />
    </View>
  );
}
