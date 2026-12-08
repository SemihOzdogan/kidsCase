import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { formatAmount, formatDateTime } from '../../../transactions';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { ScreenHeader } from '../../components/ScreenHeader';
import { TransactionDirectionIcon } from '../../components/TransactionDirectionIcon';
import {
  matchesTransactionFilters,
  TransactionFilters,
  type TransactionFiltersValue,
} from '../../components/TransactionFilters';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getTransactionFilterTypes, getTransactions } from '../../services';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Transactions'>;

const INITIAL_FILTERS: TransactionFiltersValue = {
  kind: 'Tümü',
  startDay: '',
  endDay: '',
};

export function Transactions({ navigation }: Props) {
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [transactions, filterTypes] = await Promise.all([
      getTransactions(),
      getTransactionFilterTypes(),
    ]);
    return { transactions, filterTypes };
  }, []);

  const [filters, setFilters] =
    useState<TransactionFiltersValue>(INITIAL_FILTERS);

  const transactions = data?.transactions;
  const types = data?.filterTypes ?? [
    'Tümü',
    'Bankadan Para Yükleme',
    'Kredi Kartından Para Yükleme',
    'Kredi ile Para Yükleme',
    'Bankaya Para Çekme',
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
          title="Hesap Hareketlerim"
          onBack={() => navigation.goBack()}
        />
        {loading ? (
          <LoadingState />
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
        title="Hesap Hareketlerim"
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
          renderItem={({ item }) => {
            const income = item.amountInKurus > 0;
            return (
              <Pressable
                accessibilityRole="button"
                style={styles.row}
                onPress={() =>
                  navigation.navigate('Detail', { transactionId: item.id })
                }
              >
                <View style={styles.iconWrap}>
                  <TransactionDirectionIcon
                    income={income}
                    kind={item.icon}
                    size={24}
                  />
                </View>
                <View style={styles.copy}>
                  <Text style={styles.category} numberOfLines={1}>
                    {item.category}
                  </Text>
                  <Text style={styles.title} numberOfLines={1}>
                    {item.title}
                  </Text>
                </View>
                <View style={styles.meta}>
                  <Text style={styles.date} numberOfLines={1}>
                    {item.formattedDateTime ??
                      formatDateTime(item.day, item.time)}
                  </Text>
                  <Text
                    style={[styles.amount, income && styles.amountIncome]}
                    numberOfLines={1}
                  >
                    {formatAmount(item.amountInKurus)}
                  </Text>
                </View>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                Bu filtrelerle işlem bulunamadı.
              </Text>
            </View>
          }
        />
      </View>
    </View>
  );
}
