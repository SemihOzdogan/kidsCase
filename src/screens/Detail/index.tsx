import React from 'react';
import { ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatAmount, formatDay } from '../../../transactions';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getTransactionById } from '../../services';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Detail'>;

export function Detail({ route }: Props) {
  const transactionId = route.params.transactionId;
  const {
    data: item,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getTransactionById(transactionId), [transactionId]);

  if (loading || error) {
    return (
      <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.page}>
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </SafeAreaView>
    );
  }

  if (!item) {
    return <Text style={styles.value}>İşlem bulunamadı.</Text>;
  }

  const details = [
    ['İşlem türü', item.amountInKurus > 0 ? 'Para girişi' : 'Harcama'],
    ['Tarih', formatDay(item.day)],
    ['Saat', item.time],
    ['İşlem numarası', item.id],
  ];

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.page}>
      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.card}>
          <Text style={styles.label}>{item.title}</Text>
          <Text
            style={[styles.total, item.amountInKurus > 0 && styles.credit]}
          >
            {formatAmount(item.amountInKurus)}
          </Text>
          {details.map(([label, value]) => (
            <View key={label} style={styles.option}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
