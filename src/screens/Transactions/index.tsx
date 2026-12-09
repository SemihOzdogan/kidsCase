import React, { useMemo, useState } from 'react';
import { FlatList, Image, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '../../../transactions';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { ScreenHeader } from '../../components/ScreenHeader';
import {
  matchesTransactionFilters,
  TransactionFilters,
  type TransactionFiltersValue,
} from '../../components/TransactionFilters';
import { TransactionRow } from '../../components/TransactionRow';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getTransactionFilterTypes, getTransactions } from '../../services';
import { createStyles } from './styles';
import { TransactionsSkeleton } from './TransactionsSkeleton';

type Props = NativeStackScreenProps<KidsStackParamList, 'Transactions'>;

const emptyTransactionsArt = require('../../assets/images/emptyTransactions.png');

const INITIAL_FILTERS: TransactionFiltersValue = {
  kind: 'ALL',
  startDay: '',
  endDay: '',
};

export function Transactions({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [transactions, filterTypes] = await Promise.all([
      getTransactions(),
      getTransactionFilterTypes(),
    ]);
    return { transactions, filterTypes };
  }, [i18n.language]);

  const [filters, setFilters] =
    useState<TransactionFiltersValue>(INITIAL_FILTERS);

  const transactions = data?.transactions;
  const types = data?.filterTypes ?? [
    'ALL',
    'BANK_TOPUP',
    'CARD_TOPUP',
    'CREDIT_TOPUP',
    'BANK_WITHDRAW',
  ];

  const availableDays = useMemo(
    () => [...new Set((transactions ?? []).map(item => item.day))],
    [transactions],
  );

  const visible = useMemo(
    () =>
      (transactions ?? []).filter(item =>
        matchesTransactionFilters(item, filters),
      ),
    [transactions, filters],
  );

  if (loading || error || !data || !transactions) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title={t('transaction.myMovements')}
          onBack={() => navigation.goBack()}
        />
        {loading ? (
          <TransactionsSkeleton />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScreenHeader
        title={t('transaction.myMovements')}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.body}>
        <TransactionFilters
          value={filters}
          onChange={setFilters}
          kindOptions={types}
          availableDays={availableDays}
        />

        <FlatList
          style={styles.listFlex}
          data={visible}
          extraData={filters}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TransactionRow
              category={item.category}
              title={item.title}
              date={
                item.formattedDateTime ?? formatDateTime(item.day, item.time)
              }
              amountInKurus={item.amountInKurus}
              icon={item.icon}
              onPress={() =>
                navigation.navigate('Detail', { transactionId: item.id })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyCard}>
                <Image
                  source={emptyTransactionsArt}
                  style={styles.emptyArt}
                  resizeMode="contain"
                />
                <Text style={styles.emptyTitle}>
                  {t('transaction.emptyTitle')}
                </Text>
                <Text style={styles.emptyCopy}>
                  {t('transaction.emptyCopy')}
                </Text>
              </View>
            </View>
          }
        />
      </View>
    </View>
  );
}
