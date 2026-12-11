import React, { useCallback, useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '@/shared/components/AppText';
import { AppModal } from '@/shared/components/AppModal';
import { ErrorState } from '@/shared/components/ErrorState';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { ReceiptPreviewModal } from '@/domains/transactions/components/ReceiptPreviewModal';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Snackbar } from '@/shared/components/Snackbar';
import { TransactionDirectionIcon } from '@/domains/transactions/components/TransactionDirectionIcon';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { formatMoneyAmount } from '@/shared/i18n/format';
import {
  getPendingSpendApprovalItems,
  getTransactionById,
  resolveParentTransactionAction,
} from '@/shared/services';
import type { ParentActionDecision } from '@/shared/store';
import { DetailSkeleton } from './DetailSkeleton';
import { createStyles } from './styles';
import type { DetailScreenProps } from './types';

const kliqLogo = require('@/shared/assets/images/kliqLogo.png');
const kliqLogoDark = require('@/shared/assets/images/dark/kliqLogo.png');
const fastTcmbLogo = require('@/shared/assets/images/fastTcmbLogo.png');
const fastTcmbLogoDark = require('@/shared/assets/images/dark/fastTcmbLogo.png');
const homeIcon = require('@/shared/assets/icons/home.png');

export function Detail({ navigation, route }: DetailScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const transactionId = route.params.transactionId;
  const {
    data: item,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getTransactionById(transactionId), [
    transactionId,
    i18n.language,
  ]);
  const [receiptVisible, setReceiptVisible] = useState(false);
  const [shareSnackVisible, setShareSnackVisible] = useState(false);
  const [pendingDecision, setPendingDecision] =
    useState<ParentActionDecision | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionSnack, setActionSnack] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const dismissShareSnack = useCallback(() => {
    setShareSnackVisible(false);
  }, []);

  const handleReceiptShared = useCallback(() => {
    setShareSnackVisible(true);
  }, []);

  const runParentAction = useCallback(
    async (decision: ParentActionDecision) => {
      if (actionBusy) {
        return;
      }
      setActionBusy(true);
      try {
        const updated = await resolveParentTransactionAction(
          transactionId,
          decision,
        );
        setPendingDecision(null);
        if (!updated) {
          setActionSnack({
            title: t('detail.actionFailedTitle'),
            message: t('detail.actionFailedMessage'),
          });
          return;
        }
        setActionSnack({
          title:
            decision === 'approve'
              ? t('detail.approvalSuccessTitle')
              : t('detail.rejectSuccessTitle'),
          message:
            decision === 'approve'
              ? t('detail.approvalSuccessMessage')
              : t('detail.rejectSuccessMessage'),
        });
        const remaining = await getPendingSpendApprovalItems();
        setTimeout(() => {
          if (remaining.length === 0) {
            navigation.navigate('MainTabs', { screen: 'Home' });
          } else {
            navigation.goBack();
          }
        }, 700);
      } catch {
        setPendingDecision(null);
        setActionSnack({
          title: t('detail.actionFailedTitle'),
          message: t('detail.actionFailedMessage'),
        });
      } finally {
        setActionBusy(false);
      }
    },
    [actionBusy, navigation, t, transactionId],
  );

  const homeButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.home')}
      hitSlop={8}
      onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
      style={styles.homeButton}
    >
      <Image
        source={homeIcon}
        style={styles.homeIcon}
        resizeMode="contain"
        tintColor={colors.textPrimary}
        accessibilityIgnoresInvertColors
      />
    </Pressable>
  );

  if (loading || error) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ScreenHeader
          title={t('detail.title')}
          onBack={() => navigation.goBack()}
          right={homeButton}
        />
        {loading ? (
          <DetailSkeleton />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ScreenHeader
          title={t('detail.title')}
          onBack={() => navigation.goBack()}
          right={homeButton}
        />
        <Text style={styles.missing}>{t('detail.missing')}</Text>
      </View>
    );
  }

  const income = item.amountInKurus > 0;
  const totalText =
    item.formattedTotal ?? formatMoneyAmount(item.totalInKurus / 100);
  const needsParentAction = Boolean(item.requiresParentAction);

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScreenHeader
        title={t('detail.title')}
        onBack={() => navigation.goBack()}
        right={homeButton}
      />
      <View style={styles.body}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryIcon}>
                <TransactionDirectionIcon
                  income={income}
                  kind={item.icon}
                  size={22}
                />
              </View>
              <View style={styles.summaryCopy}>
                <Text style={styles.summaryTitle} numberOfLines={1}>
                  {item.headline ?? item.title}
                </Text>
                <Text style={styles.summarySubtitle} numberOfLines={2}>
                  {item.subheadline ?? item.category}
                </Text>
              </View>
            </View>

            <View style={styles.rows}>
              {item.detailRows.map((row, index) => (
                <View key={`${row.label}-${index}`} style={styles.row}>
                  <Text style={styles.label}>{row.label}</Text>
                  <Text style={styles.colon}>:</Text>
                  <Text
                    style={styles.value}
                    numberOfLines={2}
                    ellipsizeMode="tail"
                  >
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('common.amount')}</Text>
              <Text style={styles.totalColon}>:</Text>
              <Text
                style={styles.totalValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {totalText}
              </Text>
            </View>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          {needsParentAction ? (
            <View style={styles.approvalSummary}>
              <Text style={styles.approvalSummaryTitle}>
                {t('detail.approvalPanelTitle')}
              </Text>
              {item.approvalNote ? (
                <Text style={styles.approvalSummaryNote}>
                  {item.approvalNote}
                </Text>
              ) : null}
              <Text
                style={styles.approvalSummaryAmount}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {totalText}
              </Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            {needsParentAction ? (
              <>
                <PrimaryButton
                  label={t('detail.approve')}
                  disabled={actionBusy}
                  onPress={() => setPendingDecision('approve')}
                />
                <PrimaryButton
                  label={t('detail.reject')}
                  variant="outline"
                  disabled={actionBusy}
                  onPress={() => setPendingDecision('reject')}
                />
              </>
            ) : (
              <>
                <Pressable
                  accessibilityRole="button"
                  style={[styles.actionButton, styles.receiptButton]}
                  onPress={() => setReceiptVisible(true)}
                >
                  <Text style={[styles.actionLabel, styles.receiptLabel]}>
                    {t('detail.viewReceipt')}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  style={[styles.actionButton, styles.repeatButton]}
                  onPress={() => { }}
                >
                  <Text style={styles.actionLabel}>{t('detail.repeat')}</Text>
                </Pressable>
              </>
            )}
          </View>

          {!needsParentAction ? (
            <View style={styles.footer}>
              <Image
                source={isDark ? kliqLogoDark : kliqLogo}
                style={styles.kliqLogo}
                resizeMode="contain"
                accessibilityLabel="Kliq"
                accessibilityIgnoresInvertColors
              />
              <Image
                source={isDark ? fastTcmbLogoDark : fastTcmbLogo}
                style={styles.fastLogo}
                resizeMode="contain"
                accessibilityLabel="FAST TCMB"
                accessibilityIgnoresInvertColors
              />
            </View>
          ) : null}
        </View>
      </View>

      <AppModal
        visible={pendingDecision !== null}
        variant="confirm"
        title={
          pendingDecision === 'approve'
            ? t('detail.approveConfirmTitle')
            : t('detail.rejectConfirmTitle')
        }
        message={
          pendingDecision === 'approve'
            ? t('detail.approveConfirmMessage')
            : t('detail.rejectConfirmMessage')
        }
        primaryLabel={
          pendingDecision === 'approve'
            ? t('detail.approve')
            : t('detail.reject')
        }
        primaryLoading={actionBusy}
        primaryDisabled={actionBusy}
        secondaryDisabled={actionBusy}
        onPrimary={() => {
          if (pendingDecision) {
            runParentAction(pendingDecision);
          }
        }}
        secondaryLabel={t('common.cancel')}
        onSecondary={() => {
          if (!actionBusy) {
            setPendingDecision(null);
          }
        }}
        onRequestClose={() => {
          if (!actionBusy) {
            setPendingDecision(null);
          }
        }}
      />

      <ReceiptPreviewModal
        visible={receiptVisible}
        item={item}
        onClose={() => setReceiptVisible(false)}
        onShared={handleReceiptShared}
      />

      <Snackbar
        visible={shareSnackVisible}
        title={t('detail.receiptSharedTitle')}
        message={t('detail.receiptSharedMessage')}
        onDismiss={dismissShareSnack}
        position="top"
        offset={8}
      />

      <Snackbar
        visible={actionSnack !== null}
        title={actionSnack?.title ?? ''}
        message={actionSnack?.message ?? ''}
        onDismiss={() => setActionSnack(null)}
        position="top"
        offset={8}
      />
    </View>
  );
}
