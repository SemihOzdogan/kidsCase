import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Image,
  Pressable,
  StatusBar,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance, formatDateTime } from '@/domains/transactions/lib/transactions';
import { AppModal } from '@/shared/components/AppModal';
import { Text } from '@/shared/components/AppText';
import { BottomNav } from '@/shared/components/BottomNav';
import { ErrorState } from '@/shared/components/ErrorState';
import { Icon, type IconName } from '@/shared/components/Icon';
import { ProfileModal } from '@/domains/wallet/components/ProfileModal';
import {
  PromoSlider,
  type PromoSlide,
} from '@/domains/wallet/components/PromoSlider';
import { TransactionRow } from '@/domains/transactions/components/TransactionRow';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useRefreshOnFocus } from '@/shared/hooks/useRefreshOnFocus';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { ms } from '@/shared/layout';
import { navigateToTab } from '@/app/navigation/navigateToTab';
import {
  getHomeQuickActions,
  getParentInfo,
  getPendingSpendApprovalsSummary,
  getPromoSlides,
  getTransactions,
} from '@/shared/services';
import {
  selectChildrenRevision,
  selectHasUnread,
  selectTransactionsRevision,
  useChildrenStore,
  useNotificationsStore,
  useTransactionsStore,
} from '@/shared/store';
import { copyText } from '@/shared/utils/clipboard';
import { getNameInitials } from '@/shared/utils/initials';
import {
  formatIbanGroups,
  shareIbanDetails,
} from '@/domains/wallet/utils/shareAccount';
import { HomeSkeleton } from './HomeSkeleton';
import { createStyles } from './styles';
import type { HomeScreenProps, CopiedField } from './types';

const HOME_SIDE_PADDING = 16;
const PROMO_SIDE_INSET = 0;
const COPY_FEEDBACK_MS = 1400;
function PendingApprovalsHomeCard({
  count,
  title,
  accessibilityLabel,
  onPress,
  styles,
  chevronColor,
}: {
  count: number;
  title: string;
  accessibilityLabel: string;
  onPress: () => void;
  styles: ReturnType<typeof createStyles>;
  chevronColor: string;
}) {
  const cardOpacity = useRef(new Animated.Value(0)).current;
  const accent = useRef(new Animated.Value(0)).current;
  const badgeEnter = useRef(new Animated.Value(0)).current;
  const badgePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    cardOpacity.setValue(0);
    accent.setValue(0);
    badgeEnter.setValue(0);
    badgePulse.setValue(1);

    Animated.sequence([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(accent, {
          toValue: 1,
          friction: 6,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(80),
          Animated.spring(badgeEnter, {
            toValue: 1,
            friction: 5,
            tension: 120,
            useNativeDriver: true,
          }),
          ...[1.18, 1.14, 1.12, 1.1, 1.08].flatMap(peak => [
            Animated.timing(badgePulse, {
              toValue: peak,
              duration: 220,
              useNativeDriver: true,
            }),
            Animated.timing(badgePulse, {
              toValue: 1,
              duration: 220,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]),
    ]).start();
  }, [accent, badgeEnter, badgePulse, cardOpacity, count]);

  return (
    <Animated.View style={{ opacity: cardOpacity }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [
          styles.pendingApprovalCard,
          pressed && styles.pendingApprovalCardPressed,
        ]}
      >
        <Animated.View
          style={[
            styles.pendingApprovalAccent,
            {
              transform: [
                {
                  scaleY: accent.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.15, 1],
                  }),
                },
              ],
            },
          ]}
        />
        <View style={styles.pendingApprovalCopy}>
          <Text style={styles.pendingApprovalTitle} numberOfLines={1}>
            {title}
          </Text>
        </View>
        <Animated.View
          style={{
            opacity: badgeEnter,
            transform: [
              {
                scale: badgeEnter.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.4, 1],
                }),
              },
            ],
          }}
        >
          <Animated.View
            style={[
              styles.pendingApprovalBadge,
              { transform: [{ scale: badgePulse }] },
            ]}
          >
            <Text style={styles.pendingApprovalBadgeText}>{count}</Text>
          </Animated.View>
        </Animated.View>
        <Icon name="chevron-right" size={20} color={chevronColor} />
      </Pressable>
    </Animated.View>
  );
}

export function Home({ navigation }: HomeScreenProps) {
  const { t, i18n } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const pagePad = ms(HOME_SIDE_PADDING, 0.5, windowWidth);
  const { colors } = useAppTheme();
  const styles = useMemo(
    () => createStyles(windowWidth, colors),
    [windowWidth, colors],
  );
  const [copiedField, setCopiedField] = useState<CopiedField>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [selectedPromo, setSelectedPromo] = useState<PromoSlide | null>(null);
  const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const transactionsRevision = useTransactionsStore(selectTransactionsRevision);
  const hasUnread = useNotificationsStore(selectHasUnread);

  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [
      parentInfo,
      transactions,
      promoSlides,
      quickActions,
      pendingApprovals,
    ] = await Promise.all([
      getParentInfo(),
      getTransactions(),
      getPromoSlides(),
      getHomeQuickActions(),
      getPendingSpendApprovalsSummary(),
    ]);
    return {
      parentInfo,
      transactions,
      promoSlides,
      quickActions,
      pendingApprovals,
    };
  }, [childrenRevision, transactionsRevision, i18n.language]);
  useRefreshOnFocus(reload);

  useEffect(() => {
    return () => {
      if (copyResetRef.current) {
        clearTimeout(copyResetRef.current);
      }
    };
  }, []);

  if (loading || error || !data) {
    return (
      <View style={styles.homePage}>
        {loading ? (
          <HomeSkeleton />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
        <BottomNav
          active="Home"
          onNavigate={route => navigateToTab(navigation, route)}
        />
      </View>
    );
  }

  const { parentInfo, transactions, promoSlides, quickActions, pendingApprovals } =
    data;

  /** Newest first — same order as Transactions (“Tümünü Gör”). */
  const recentTransactions = transactions.slice(0, 4);
  const parentInitials =
    parentInfo.initials ?? getNameInitials(parentInfo.fullName);
  const iban = parentInfo.iban ?? '';
  const formattedIban = iban ? formatIbanGroups(iban) : '—';
  async function handleCopy(field: Exclude<CopiedField, null>, value: string) {
    const ok = await copyText(value);
    if (!ok) {
      return;
    }

    setCopiedField(field);
    if (copyResetRef.current) {
      clearTimeout(copyResetRef.current);
    }
    copyResetRef.current = setTimeout(() => {
      setCopiedField(null);
      copyResetRef.current = null;
    }, COPY_FEEDBACK_MS);
  }

  async function handleShareIban() {
    if (!iban) {
      return;
    }
    await shareIbanDetails(parentInfo.fullName, iban);
  }

  function renderCopyIcon(active: boolean) {
    if (active) {
      return (
        <View style={styles.checkIcon} accessibilityElementsHidden>
          <View style={styles.checkMark} />
        </View>
      );
    }

    return (
      <View style={styles.copyIcon} accessibilityElementsHidden>
        <View style={styles.copyBack} />
        <View style={styles.copyFront} />
      </View>
    );
  }

  return (
    <View style={styles.homePage}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView edges={['top']} style={styles.homeMain}>
        <View style={styles.hero}>
          <View style={styles.homeHeader}>
            <View style={styles.accountDetails}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  copiedField === 'kliq'
                    ? t('home.copiedKliq')
                    : t('home.copyKliq', { id: parentInfo.parentId })
                }
                onPress={() => handleCopy('kliq', parentInfo.parentId)}
                style={styles.accountLine}
                hitSlop={6}
              >
                <Text style={styles.accountId} numberOfLines={1}>
                  {t('home.kliqIdLine', { id: parentInfo.parentId })}
                </Text>
                {renderCopyIcon(copiedField === 'kliq')}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('home.shareIban', { iban: formattedIban })}
                disabled={!iban}
                onPress={handleShareIban}
                style={styles.accountLine}
                hitSlop={6}
              >
                <Text style={styles.accountId} numberOfLines={1}>
                  {formattedIban}
                </Text>
                {renderCopyIcon(false)}
              </Pressable>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                hasUnread
                  ? t('home.notificationsUnread')
                  : t('home.notifications')
              }
              onPress={() => navigation.navigate('Notifications')}
              style={styles.bellButton}
            >
              <Image
                source={require('@/shared/assets/icons/bell.png')}
                style={styles.bellIcon}
                resizeMode="contain"
                tintColor={colors.onInk}
              />
              {hasUnread ? <View style={styles.bellBadge} /> : null}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('home.profileA11y', {
                name: parentInfo.fullName,
              })}
              onPress={() => setProfileOpen(true)}
              style={styles.profileCircle}
              hitSlop={6}
            >
              <Text style={styles.profileInitial}>{parentInitials}</Text>
            </Pressable>
          </View>
          <Text style={styles.balanceLabel}>{t('home.totalBalance')}</Text>
          <Text
            style={styles.balance}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
          >
            {formatBalance(parentInfo.totalBalance)}
          </Text>
        </View>

        <View style={[styles.homeContent, { paddingHorizontal: pagePad }]}>
          <View style={styles.quickActions}>
            {quickActions.map(action => (
              <View key={action.code} style={styles.quickAction}>
                <Icon
                  name={action.icon as IconName}
                  size={22}
                  color={colors.ink}
                />
                <Text style={styles.quickLabel} numberOfLines={1}>
                  {action.label}
                </Text>
              </View>
            ))}
          </View>

          {pendingApprovals.totalCount > 0 ? (
            <PendingApprovalsHomeCard
              count={pendingApprovals.totalCount}
              title={t('home.pendingApprovalTitle')}
              accessibilityLabel={t('home.pendingApprovalA11y', {
                count: pendingApprovals.totalCount,
              })}
              onPress={() => navigation.navigate('PendingApprovals')}
              styles={styles}
              chevronColor={colors.greenDeep}
            />
          ) : null}

          <PromoSlider
            slides={promoSlides}
            sideInset={PROMO_SIDE_INSET}
            paused={selectedPromo != null}
            onPressSlide={slide => setSelectedPromo(slide)}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} numberOfLines={1}>
              {t('home.movements')}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('Transactions')}
              hitSlop={8}
            >
              <View style={styles.linkRow}>
                <Text style={styles.link}>{t('home.seeAll')}</Text>
                <Icon name="arrow-forward" size={14} color={colors.link} />
              </View>
            </Pressable>
          </View>

          <FlatList
            style={styles.txList}
            data={recentTransactions}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.txListContent}
            renderItem={({ item }) => (
              <TransactionRow
                category={item.category}
                title={item.title}
                date={
                  item.formattedDateTime ??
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
      </SafeAreaView>
      <BottomNav
        active="Home"
        onNavigate={route => navigateToTab(navigation, route)}
      />

      <ProfileModal
        visible={profileOpen}
        initials={parentInitials}
        fullName={parentInfo.fullName}
        contractActive={Boolean(parentInfo.hasActiveContract)}
        rows={[
          {
            id: 'kliq',
            label: t('profile.kliqId'),
            value: parentInfo.parentId,
            copyValue: parentInfo.parentId,
          },
          {
            id: 'iban',
            label: t('profile.iban'),
            value: formattedIban,
            onShare: iban ? () => {
              handleShareIban();
            } : undefined,
          },
        ]}
        onClose={() => setProfileOpen(false)}
      />

      <AppModal
        visible={selectedPromo != null}
        variant="none"
        wide
        title={selectedPromo?.title ?? ''}
        message={
          selectedPromo
            ? `${selectedPromo.eyebrow}\n\n${selectedPromo.description}`
            : undefined
        }
        primaryLabel={t('common.ok')}
        onPrimary={() => setSelectedPromo(null)}
        onRequestClose={() => setSelectedPromo(null)}
      />

    </View>
  );
}
