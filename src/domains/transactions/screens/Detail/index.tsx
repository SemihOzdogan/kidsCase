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
import { ErrorState } from '@/shared/components/ErrorState';
import { ReceiptPreviewModal } from '@/domains/transactions/components/ReceiptPreviewModal';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Snackbar } from '@/shared/components/Snackbar';
import { TransactionDirectionIcon } from '@/domains/transactions/components/TransactionDirectionIcon';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { formatMoneyAmount } from '@/shared/i18n/format';
import { getTransactionById } from '@/shared/services';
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

  const dismissShareSnack = useCallback(() => {
    setShareSnackVisible(false);
  }, []);

  const handleReceiptShared = useCallback(() => {
    setShareSnackVisible(true);
  }, []);

  const homeButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.home')}
      hitSlop={8}
      onPress={() => navigation.navigate('Home')}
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
                  <Text style={styles.value}>{row.value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('common.amount')}</Text>
              <Text style={styles.totalColon}>:</Text>
              <Text style={styles.totalValue}>{totalText}</Text>
            </View>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <View style={styles.actions}>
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
              onPress={() => {}}
            >
              <Text style={styles.actionLabel}>{t('detail.repeat')}</Text>
            </Pressable>
          </View>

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
        </View>
      </View>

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
    </View>
  );
}
