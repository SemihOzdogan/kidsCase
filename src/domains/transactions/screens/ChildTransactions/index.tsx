import React, { useMemo, useState } from 'react';
import { FlatList, Image, StatusBar, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDateTime } from '@/domains/transactions/lib/transactions';
import { Text } from '@/shared/components/AppText';
import { ErrorState } from '@/shared/components/ErrorState';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '@/shared/components/ScreenHeader';
import {
  matchesTransactionFilters,
  TransactionFilters,
  type TransactionFiltersValue,
} from '@/domains/transactions/components/TransactionFilters';
import { TransactionRow } from '@/domains/transactions/components/TransactionRow';
import { resolveCategoryLabel } from '@/shared/content/resolve';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { getChildTransactions, getTransactionFilterTypes } from '@/shared/services';
import {
  selectTransactionsRevision,
  useTransactionsStore,
} from '@/shared/store';
import { TransactionsSkeleton } from '@/domains/transactions/screens/Transactions/TransactionsSkeleton';
import { createStyles } from './styles';
import type { ChildTransactionsScreenProps } from './types';

function childRowCategory(type: string | undefined, amount: number) {
  const income =
    type === 'INCOME' || (type !== 'EXPENSE' && amount > 0);
  return resolveCategoryLabel(income ? 'INCOMING' : 'OUTGOING');
}

function childRowIcon(type: string | undefined, amount: number) {
  const income =
    type === 'INCOME' || (type !== 'EXPENSE' && amount > 0);
  return income ? 'incoming' : 'outgoing';
}

const emptyTransactionsArt = require('@/shared/assets/images/emptyTransactions.png');

const INITIAL_FILTERS: TransactionFiltersValue = {
  kind: 'ALL',
  startDay: '',
  endDay: '',
};

export function ChildTransactions({ navigation, route }: ChildTransactionsScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childId = route.params.childId;
  const initialKind = route.params.initialKind;
  const transactionsRevision = useTransactionsStore(selectTransactionsRevision);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [group, filterTypes] = await Promise.all([
      getChildTransactions(childId),
      getTransactionFilterTypes(),
    ]);
    return { group, filterTypes };
  }, [childId, i18n.language, transactionsRevision]);
  const [filters, setFilters] = useState<TransactionFiltersValue>(() => ({
    ...INITIAL_FILTERS,
    kind: initialKind || INITIAL_FILTERS.kind,
  }));

  const group = data?.group;
  const types = useMemo(() => {
    const fromTabs = (group?.filterTabs ?? [])
      .map(tab => ('key' in tab ? String(tab.key) : ''))
      .filter(Boolean);
    const base =
      fromTabs.length > 0
        ? fromTabs
        : data?.filterTypes ?? [
            'ALL',
            'INCOMING',
            'OUTGOING',
            'PENDING_APPROVAL',
          ];
    // Always keep the filter visible, even when there are no pending items.
    if (!base.includes('PENDING_APPROVAL')) {
      return [...base, 'PENDING_APPROVAL'];
    }
    return base;
  }, [group, data?.filterTypes]);

  const emptyState =
    group && 'emptyState' in group
      ? (
          group as {
            emptyState?: {
              illustrationKey?: string;
              title?: string;
              description?: string;
            };
          }
        ).emptyState
      : undefined;

  const availableDays = useMemo(
    () =>
      [...new Set((group?.items ?? []).map(item => item.date.slice(0, 10)))],
    [group],
  );

  const items = useMemo(() => {
    return (group?.items ?? []).filter(item =>
      matchesTransactionFilters(
        {
          day: item.date.slice(0, 10),
          amount: item.amount,
          type: item.type,
          status: item.status,
          category:
            'category' in item && item.category
              ? String(item.category)
              : 'categoryCode' in item
                ? String(item.categoryCode)
                : undefined,
          icon: item.categoryIcon,
        },
        filters,
      ),
    );
  }, [filters, group]);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={{ flex: 1 }}>
          {loading ? (
            <TransactionsSkeleton contentTop={headerOffset + 8} />
          ) : (
            <View style={{ paddingTop: headerOffset, flex: 1 }}>
              <ErrorState error={error} onRetry={reload} />
            </View>
          )}
        </View>
        <ScreenHeader
          title={t('transaction.movements')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={[styles.body, { paddingTop: headerOffset }]}>
        <TransactionFilters
          value={filters}
          onChange={setFilters}
          kindOptions={types}
          availableDays={availableDays}
        />

        <FlatList
          style={styles.listFlex}
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyCard}>
                <Image
                  source={emptyTransactionsArt}
                  style={styles.emptyArt}
                  resizeMode="contain"
                />
                <Text style={styles.emptyTitle}>
                  {emptyState?.title ?? t('transaction.emptyTitle')}
                </Text>
                <Text style={styles.emptyCopy}>
                  {emptyState?.description ?? t('transaction.emptyCopy')}
                </Text>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <TransactionRow
              category={childRowCategory(item.type, item.amount)}
              title={item.title}
              date={formatDateTime(item.date)}
              amountInKurus={Math.round(item.amount * 100)}
              icon={childRowIcon(item.type, item.amount)}
              onPress={() =>
                navigation.navigate('Detail', { transactionId: item.id })
              }
            />
          )}
        />
      </View>
      <ScreenHeader
        title={t('transaction.movements')}
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
    </View>
  );
}
