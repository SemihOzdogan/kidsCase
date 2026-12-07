import React from 'react';
import { ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRegisteredChildren } from '../../mock-data/family';
import { formatBalance } from '../../../transactions';
import { BottomNav } from '../../components/BottomNav';
import { Text } from '../../components/AppText';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Cards'>;

export function Cards({ navigation }: Props) {
  const children = getRegisteredChildren();

  return (
    <View style={styles.page}>
      <SafeAreaView edges={['left', 'right', 'top']} style={styles.body}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.pageHeading}>Kartlarım</Text>
          {children.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>Henüz kart yok</Text>
              <Text style={styles.emptyCopy}>
                Çocuk eklediğinde Kliq Kids kartları burada görünecek.
              </Text>
            </View>
          ) : (
            children.map(child => (
              <View key={child.id} style={styles.cardItem}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardBrand}>Kliq Kids</Text>
                  <Text style={styles.cardStatus}>● AKTİF</Text>
                </View>
                <Text style={styles.cardNumber}>
                  {child.account.card.maskedCardNumber}
                </Text>
                <View style={styles.cardBottom}>
                  <Text style={styles.cardName}>{child.fullName}</Text>
                  <Text style={styles.cardLimit}>
                    Günlük limit {formatBalance(child.account.card.dailyLimit)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
      <BottomNav
        active="Cards"
        onNavigate={route => navigation.navigate(route)}
      />
    </View>
  );
}
