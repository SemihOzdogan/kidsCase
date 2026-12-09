import React, { useMemo, useState } from 'react';
import { FlatList, Image, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDateTime } from '../../../transactions';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '../../components/ScreenHeader';
import {
  matchesTransactionFilters,
  TransactionFilters,
  type TransactionFiltersValue,
} from '../../components/TransactionFilters';
import { TransactionRow } from '../../components/TransactionRow';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getChildTransactions, getTransactionFilterTypes } from '../../services';
import { TransactionsSkeleton } from '../Transactions/TransactionsSkeleton';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'ChildTransactions'>;

const emptyTransactionsArt = require('../../assets/images/emptyTransactions.png');

const INITIAL_FILTERS: TransactionFiltersValue = {
  kind: 'ALL',
  startDay: '',
  endDay: '',
};

export function ChildTransactions({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childId = route.params.childId;
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [group, filterTypes] = await Promise.all([
      getChildTransactions(childId),
      getTransactionFilterTypes(),
    ]);
    return { group, filterTypes };
  }, [childId, i18n.language]);
  const [filters, setFilters] =
    useState<TransactionFiltersValue>(INITIAL_FILTERS);

  const group = data?.group;
  const types = useMemo(() => {
    const fromTabs = (group?.filterTabs ?? [])
      .map(tab => ('key' in tab ? String(tab.key) : ''))
      .filter(Boolean);
    if (fromTabs.length > 0) {
      return fromTabs;
    }
    return data?.filterTypes ?? ['ALL', 'EXPENSE', 'INCOME', 'PENDING_APPROVAL'];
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
    const list = group?.items ?? [];
    return list.filter(item =>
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
              category={
                'category' in item && item.category
                  ? String(item.category)
                  : String(item.categoryCode ?? '')
              }
              title={item.title}
              date={formatDateTime(item.date)}
              amountInKurus={Math.round(item.amount * 100)}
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
