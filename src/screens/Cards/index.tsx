import React, { useMemo } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance } from '../../../transactions';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import { navigateToTab } from '../../navigation/navigateToTab';
import type { KidsStackParamList } from '../../navigation/types';
import { getParentInfo, getRegisteredChildren } from '../../services';
import type { ParentInfo, RegisteredChild } from '../../services';
import { selectChildrenRevision, useChildrenStore } from '../../store';
import { CardsSkeleton } from './CardsSkeleton';
import { createStyles } from './styles';

const creditCardArt = require('../../assets/images/greenCard.png');

type Props = NativeStackScreenProps<KidsStackParamList, 'Cards'>;

type CardViewModel = {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  brand: string;
  isMember: boolean;
  maskedCardNumber: string;
  cardStatus: string;
  dailyLimit: number;
  onPress?: () => void;
};

function statusLabelFor(
  cardStatus: string,
  t: (key: string) => string,
): string {
  if (cardStatus === 'ACTIVE') {
    return t('cards.statusActive');
  }
  if (cardStatus === 'PENDING') {
    return t('cards.statusPending');
  }
  if (cardStatus === 'FROZEN') {
    return t('cards.statusFrozen');
  }
  return String(cardStatus);
}

function buildParentCard(
  parent: ParentInfo,
  onPress: () => void,
): CardViewModel | null {
  const card = parent.card;
  if (!card) {
    return null;
  }
  return {
    id: card.cardId,
    fullName: parent.fullName,
    brand: 'Kliq',
    isMember: Boolean(parent.hasActiveContract),
    maskedCardNumber: card.maskedCardNumber,
    cardStatus: card.cardStatus,
    dailyLimit: card.dailyLimit,
    onPress,
  };
}

function buildChildCard(
  child: RegisteredChild,
  onPress: () => void,
): CardViewModel | null {
  const card = child.account?.card;
  if (!card) {
    return null;
  }
  return {
    id: child.id,
    fullName: child.fullName,
    avatarUrl: child.avatarUrl,
    brand: 'Kliq Kids',
    isMember: child.status === 'ACTIVE',
    maskedCardNumber: card.maskedCardNumber,
    cardStatus: card.cardStatus,
    dailyLimit: card.dailyLimit,
    onPress,
  };
}

export function Cards({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const {
    data,
    loading,
    error,
    reload,
  } = useServiceQuery(async () => {
    const [parentInfo, children] = await Promise.all([
      getParentInfo(),
      getRegisteredChildren(),
    ]);
    return { parentInfo, children };
  }, [childrenRevision]);
  useRefreshOnFocus(reload);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <CardsHeader styles={styles} />
        {loading ? (
          <CardsSkeleton />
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

  const cards: CardViewModel[] = [];
  const parentCard = buildParentCard(data.parentInfo, () =>
    navigation.navigate('ParentDetail', {
      parentName: data.parentInfo.fullName,
    }),
  );
  if (parentCard) {
    cards.push(parentCard);
  }
  for (const child of data.children) {
    if (child.status === 'CLOSED') {
      continue;
    }
    if (child.account?.card?.cardStatus === 'CANCELLED') {
      continue;
    }
    const childCard = buildChildCard(child, () =>
      navigation.navigate('ChildDetail', {
        childId: child.id,
        childName: child.fullName,
      }),
    );
    if (childCard) {
      cards.push(childCard);
    }
  }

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
              <Text style={styles.emptyTitle}>{t('cards.emptyTitle')}</Text>
              <Text style={styles.emptyCopy}>{t('cards.emptyCopy')}</Text>
            </View>
          ) : (
            <>
              {cards.map(card => {
                const isActive = card.cardStatus === 'ACTIVE';
                const statusLabel = statusLabelFor(card.cardStatus, t);

                return (
                  <Pressable
                    key={card.id}
                    accessibilityRole={card.onPress ? 'button' : 'none'}
                    accessibilityLabel={t('cards.cardA11y', {
                      name: card.fullName,
                      status: statusLabel,
                    })}
                    disabled={!card.onPress}
                    onPress={card.onPress}
                    style={({ pressed }) => [
                      styles.cardShell,
                      Boolean(card.onPress) &&
                        pressed && {
                          opacity: 0.94,
                          transform: [{ scale: 0.985 }],
                        },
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
                          <Text style={styles.cardBrand}>{card.brand}</Text>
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
                          {card.maskedCardNumber}
                        </Text>
                        <View style={styles.holderRow}>
                          <Avatar
                            name={card.fullName}
                            uri={card.avatarUrl}
                            size={34}
                            isMember={card.isMember}
                          />
                          <Text style={styles.cardName} numberOfLines={1}>
                            {card.fullName}
                          </Text>
                        </View>
                        <View style={styles.limitChip}>
                          <Text style={styles.cardLimit}>
                            {t('cards.dailyLimit', {
                              amount: formatBalance(card.dailyLimit),
                            })}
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
  const { t } = useTranslation();

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View style={styles.headerOverscrollFill} />
        <Text style={styles.heading}>{t('cards.title')}</Text>
      </View>
    </SafeAreaView>
  );
}
