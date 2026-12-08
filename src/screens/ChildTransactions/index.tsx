import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatAmount, formatDateTime } from '../../../transactions';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '../../components/ScreenHeader';
import { TransactionDirectionIcon } from '../../components/TransactionDirectionIcon';
import {
  matchesTransactionFilters,
  TransactionFilters,
  type TransactionFiltersValue,
} from '../../components/TransactionFilters';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getChildTransactions, getTransactionFilterTypes } from '../../services';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'ChildTransactions'>;

const INITIAL_FILTERS: TransactionFiltersValue = {
  kind: 'Tümü',
  startDay: '',
  endDay: '',
};

export function ChildTransactions({ navigation, route }: Props) {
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
  }, [childId]);
  const [filters, setFilters] =
    useState<TransactionFiltersValue>(INITIAL_FILTERS);

  const group = data?.group;
  const types = useMemo(() => {
    const fromTabs = (group?.filterTabs ?? [])
      .map(tab => tab.label)
      .filter(Boolean);
    if (fromTabs.length > 0) {
      return fromTabs;
    }
    return data?.filterTypes ?? ['Tümü', 'Harcamalar', 'Gelen Transferler'];
  }, [group, data?.filterTypes]);

  const emptyState =
    group && 'emptyState' in group
      ? (
          group as {
            emptyState?: {
              title: string;
              description: string;
              ctaText?: string;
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
          category: item.category,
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
        <View style={{ paddingTop: headerOffset, flex: 1 }}>
          {loading ? (
            <LoadingState />
          ) : (
            <ErrorState error={error} onRetry={reload} />
          )}
        </View>
        <ScreenHeader
          title="Hesap Hareketleri"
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
              <Text style={styles.emptyTitle}>
                {emptyState?.title ?? 'Henüz Hesap Hareketi Bulunmuyor'}
              </Text>
              <Text style={styles.emptyCopy}>
                {emptyState?.description ??
                  'Seçili döneme ait işlem bulunamadı.'}
              </Text>
              {emptyState?.ctaText ? (
                <PrimaryButton
                  label={emptyState.ctaText}
                  style={styles.emptyCta}
                  onPress={() => undefined}
                />
              ) : null}
            </View>
          }
          renderItem={({ item }) => {
            const income = item.amount > 0;
            return (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('Detail', { transactionId: item.id })
                }
                style={styles.row}
              >
                <View style={styles.icon}>
                  <TransactionDirectionIcon income={income} size={22} />
                </View>
                <View style={styles.copy}>
                  <Text style={styles.subtitle} numberOfLines={1}>
                    {item.category}
                  </Text>
                  <Text numberOfLines={1} style={styles.title}>
                    {item.title}
                  </Text>
                </View>
                <View style={styles.meta}>
                  <Text style={styles.date}>{formatDateTime(item.date)}</Text>
                  <Text
                    style={[styles.amount, income && styles.incomeAmount]}
                  >
                    {formatAmount(Math.round(item.amount * 100))}
                  </Text>
                </View>
              </Pressable>
            );
          }}
        />
      </View>
      <ScreenHeader
        title="Hesap Hareketleri"
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
    </View>
  );
}
