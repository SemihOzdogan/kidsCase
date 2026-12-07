import React from 'react';
import { ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  formatAmount,
  formatDay,
  transactions,
} from '../../../transactions';
import { Text } from '../../components/AppText';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Detail'>;

export function Detail({ route }: Props) {
  const item = transactions.find(
    record => record.id === route.params.transactionId,
  );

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

