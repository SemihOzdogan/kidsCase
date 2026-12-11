import React, { useEffect, useMemo } from 'react';
import { FlatList, StatusBar, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useIsFocused } from '@react-navigation/native';
import { formatDateTime } from '@/domains/transactions/lib/transactions';
import { ErrorState } from '@/shared/components/ErrorState';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { TransactionRow } from '@/domains/transactions/components/TransactionRow';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { getPendingSpendApprovalItems } from '@/shared/services';
import {
  selectTransactionsRevision,
  useTransactionsStore,
} from '@/shared/store';
import { TransactionsSkeleton } from '@/domains/transactions/screens/Transactions/TransactionsSkeleton';
import { createStyles } from './styles';
import type { PendingApprovalsScreenProps } from './types';

export function PendingApprovals({ navigation }: PendingApprovalsScreenProps) {
  const { t, i18n } = useTranslation();
  const isFocused = useIsFocused();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const transactionsRevision = useTransactionsStore(selectTransactionsRevision);
  const { data, loading, error, reload } = useServiceQuery(
    () => getPendingSpendApprovalItems(),
    [i18n.language, transactionsRevision],
  );

  useEffect(() => {
    if (isFocused && !loading && !error && data && data.length === 0) {
      navigation.navigate('MainTabs', { screen: 'Home' });
    }
  }, [data, error, isFocused, loading, navigation]);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title={t('pendingApprovals.title')}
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

  if (data.length === 0) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title={t('pendingApprovals.title')}
          onBack={() => navigation.navigate('MainTabs', { screen: 'Home' })}
        />
        <TransactionsSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScreenHeader
        title={t('pendingApprovals.title')}
        onBack={() => navigation.goBack()}
      />
      <View style={styles.body}>
        <FlatList
          style={styles.listFlex}
          data={data}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TransactionRow
              category={item.childName}
              title={item.approvalNote || item.title}
              date={
                item.formattedDateTime ||
                formatDateTime(item.day, item.time)
              }
              amountInKurus={item.amountInKurus}
              icon={item.icon}
              onPress={() =>
                navigation.navigate('Detail', { transactionId: item.id })
              }
            />
          )}
        />
      </View>
    </View>
  );
}
