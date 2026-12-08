import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance } from '../../../transactions';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import { navigateToTab } from '../../navigation/navigateToTab';
import type { KidsStackParamList } from '../../navigation/types';
import { getRegisteredChildren } from '../../services';
import { selectChildrenRevision, useChildrenStore } from '../../store';
import { createStyles } from './styles';

const creditCardArt = require('../../assets/images/greenCard.png');

type Props = NativeStackScreenProps<KidsStackParamList, 'Cards'>;

export function Cards({ navigation }: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const {
    data: children,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getRegisteredChildren(), [childrenRevision]);
  useRefreshOnFocus(reload);

  if (loading || error || !children) {
    return (
      <View style={styles.page}>
        <CardsHeader styles={styles} />
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
        <BottomNav
          active="Cards"
          onNavigate={route => navigateToTab(navigation, route)}
        />
      </View>
    );
  }

  const cards = children.filter(child => Boolean(child.account?.card));

  return (
    <View style={styles.page}>
      <View style={styles.body}>
        <CardsHeader styles={styles} />
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {cards.length === 0 ? (
            <View style={styles.empty}>
              <Image
                source={creditCardArt}
                style={styles.emptyArt}
                resizeMode="contain"
              />
              <Text style={styles.emptyTitle}>Henüz kart yok</Text>
              <Text style={styles.emptyCopy}>
                Çocuk eklediğinde Kliq Kids kartları burada görünecek.
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionLabel}>Kartlar</Text>
              {cards.map(child => {
                const cardStatus = child.account.card.cardStatus;
                const isActive = cardStatus === 'ACTIVE';
                const statusLabel =
                  cardStatus === 'ACTIVE'
                    ? 'AKTİF'
                    : cardStatus === 'PENDING'
                      ? 'BEKLEMEDE'
                      : cardStatus === 'FROZEN'
                        ? 'DONDURULDU'
                        : String(cardStatus);

                return (
                  <Pressable
                    key={child.id}
                    accessibilityRole="button"
                    accessibilityLabel={`${child.fullName} kartı, ${statusLabel}`}
                    onPress={() =>
                      navigation.navigate('ChildDetail', {
                        childId: child.id,
                        childName: child.fullName,
                      })
                    }
                    style={({ pressed }) => [
                      styles.cardShell,
                      pressed && { opacity: 0.94, transform: [{ scale: 0.985 }] },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardItem,
                        !isActive && styles.cardItemInactive,
                      ]}
                    >
                      <View
                        style={[
                          styles.cardGlow,
                          styles.cardGlowTop,
                          !isActive && styles.cardGlowInactiveTop,
                        ]}
                      />
                      <View
                        style={[
                          styles.cardGlow,
                          styles.cardGlowBottom,
                          !isActive && styles.cardGlowInactiveBottom,
                        ]}
                      />
                      <View
                        style={[
                          styles.cardEdge,
                          !isActive && styles.cardEdgeInactive,
                        ]}
                      />

                      <View style={styles.cardTop}>
                        <View style={styles.brandRow}>
                          <View style={styles.brandMark} />
                          <Text style={styles.cardBrand}>Kliq Kids</Text>
                        </View>
                        <View
                          style={[
                            styles.statusPill,
                            !isActive && styles.statusPillInactive,
                          ]}
                        >
                          <View
                            style={[
                              styles.cardStatusDot,
                              !isActive && styles.cardStatusDotInactive,
                            ]}
                          />
                          <Text style={styles.cardStatus}>{statusLabel}</Text>
                        </View>
                      </View>

                      <View style={styles.chip}>
                        <View style={styles.chipLine} />
                        <View style={[styles.chipLine, styles.chipLineMid]} />
                        <View style={styles.chipLine} />
                      </View>

                      <View style={styles.cardMid}>
                        <Text style={styles.cardNumber}>
                          {child.account.card.maskedCardNumber}
                        </Text>
                        <View style={styles.holderRow}>
                          <Avatar
                            name={child.fullName}
                            uri={child.avatarUrl}
                            size={34}
                            isMember={child.status === 'ACTIVE'}
                          />
                          <Text style={styles.cardName} numberOfLines={1}>
                            {child.fullName}
                          </Text>
                        </View>
                        <View style={styles.limitChip}>
                          <Text style={styles.cardLimit}>
                            Günlük limit{' '}
                            {formatBalance(child.account.card.dailyLimit)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.mastercard}>
                        <View style={[styles.mcCircle, styles.mcRed]} />
                        <View style={[styles.mcCircle, styles.mcOrange]} />
                      </View>
                    </View>
                  </Pressable>
                );
              })}
            </>
          )}
        </ScrollView>
        <BottomNav
          active="Cards"
          onNavigate={route => navigateToTab(navigation, route)}
        />
      </View>
    </View>
  );
}

function CardsHeader({
  styles,
}: {
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.headerOverscrollFill} />
        <Text style={styles.heading}>Kartlarım</Text>
      </View>
    </SafeAreaView>
  );
}
