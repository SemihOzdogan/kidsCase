import React from 'react';
import { ScrollView, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance } from '../../../transactions';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { Text } from '../../components/AppText';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getRegisteredChildren } from '../../services';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Cards'>;

export function Cards({ navigation }: Props) {
  const {
    data: children,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getRegisteredChildren(), []);

  if (loading || error || !children) {
    return (
      <View style={styles.page}>
        <CardsHeader />
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
        <BottomNav
          active="Cards"
          onNavigate={route => navigation.navigate(route)}
        />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={styles.body}>
        <CardsHeader />
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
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
        <BottomNav
          active="Cards"
          onNavigate={route => navigation.navigate(route)}
        />
      </View>
    </View>
  );
}

function CardsHeader() {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.heading}>Kartlarım</Text>
      </View>
    </SafeAreaView>
  );
}
