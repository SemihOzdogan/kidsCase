import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { formatAmount, formatDay } from '../../../transactions';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getChildTransactions } from '../../services';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'ChildTransactions'>;
type FilterKey = 'ALL' | 'EXPENSE' | 'INCOME' | 'PENDING_APPROVAL';

export function ChildTransactions({ navigation, route }: Props) {
  const childId = route.params.childId;
  const {
    data: group,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getChildTransactions(childId), [childId]);
  const [filter, setFilter] = useState<FilterKey>('ALL');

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

  const items = useMemo(() => {
    const list = group?.items ?? [];
    if (filter === 'ALL') {
      return list;
    }
    if (filter === 'PENDING_APPROVAL') {
      return list.filter(item => item.status === 'PENDING_APPROVAL');
    }
    return list.filter(item => item.type === filter);
  }, [filter, group]);

  if (loading || error) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title="Hesap Hareketleri"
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
      <StatusBar barStyle="dark-content" />
      <ScreenHeader
        title="Hesap Hareketleri"
        onBack={() => navigation.goBack()}
      />
      <View style={styles.tabs}>
        {(group?.filterTabs ?? []).map(tab => {
          const active = filter === tab.key;
          return (
            <Pressable
              key={tab.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(tab.key as FilterKey)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={items}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {emptyState?.title ?? 'Henüz Hesap Hareketi Bulunmuyor'}
            </Text>
            <Text style={styles.emptyCopy}>
              {emptyState?.description ??
                'Seçili döneme ait işlem bulunamadı.'}
            </Text>
            {emptyState?.ctaText && (
              <PrimaryButton
                label={emptyState.ctaText}
                style={styles.emptyCta}
                onPress={() => undefined}
              />
            )}
          </View>
        }
        renderItem={({ item }) => {
          const pending = item.status === 'PENDING_APPROVAL';
          const income = item.amount > 0;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('Detail', { transactionId: item.id })
              }
              style={styles.row}
            >
              <View
                style={[
                  styles.icon,
                  income && styles.incomeIcon,
                  pending && styles.pendingIcon,
                ]}
              >
                <Text style={styles.iconText}>
                  {pending ? '!' : income ? '↓' : '↗'}
                </Text>
              </View>
              <View style={styles.copy}>
                <Text numberOfLines={1} style={styles.title}>
                  {item.title}
                </Text>
                <Text style={styles.subtitle}>{item.category}</Text>
              </View>
              <View style={styles.meta}>
                <Text style={styles.date}>
                  {formatDay(item.date.slice(0, 10))}
                </Text>
                <Text
                  style={[
                    styles.amount,
                    income && styles.incomeAmount,
                    pending && styles.pendingAmount,
                  ]}
                >
                  {formatAmount(Math.round(item.amount * 100))}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
