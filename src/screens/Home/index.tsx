import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  useWindowDimensions,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { formatBalance, formatDateTime } from '../../../transactions';
import { AppModal } from '../../components/AppModal';
import { Text } from '../../components/AppText';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { Icon, type IconName } from '../../components/Icon';
import { LoadingState } from '../../components/LoadingState';
import { ProfileModal } from '../../components/ProfileModal';
import {
  PromoSlider,
  type PromoSlide,
} from '../../components/PromoSlider';
import { TransactionRow } from '../../components/TransactionRow';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import { ms } from '../../layout';
import { navigateToTab } from '../../navigation/navigateToTab';
import type { KidsStackParamList } from '../../navigation/types';
import {
  getHomeQuickActions,
  getParentInfo,
  getPromoSlides,
  getTransactions,
} from '../../services';
import {
  selectChildrenRevision,
  selectHasUnread,
  useChildrenStore,
  useNotificationsStore,
} from '../../store';
import { copyText } from '../../utils/clipboard';
import { getNameInitials } from '../../utils/initials';
import {
  formatIbanGroups,
  shareIbanDetails,
} from '../../utils/shareAccount';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Home'>;
type CopiedField = 'kliq' | null;

const HOME_SIDE_PADDING = 16;
const PROMO_SIDE_INSET = 0;
const COPY_FEEDBACK_MS = 1400;

export function Home({ navigation }: Props) {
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
  const hasUnread = useNotificationsStore(selectHasUnread);

  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [parentInfo, transactions, promoSlides, quickActions] =
      await Promise.all([
        getParentInfo(),
        getTransactions(),
        getPromoSlides(),
        getHomeQuickActions(),
      ]);
    return {
      parentInfo,
      transactions,
      promoSlides,
      quickActions,
    };
  }, [childrenRevision]);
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
          <LoadingState style={styles.homeLoading} />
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

  const { parentInfo, transactions, promoSlides, quickActions } = data;

  const homePreview = transactions
    .filter(
      item =>
        item.status === 'COMPLETED' && typeof item.homePreviewOrder === 'number',
    )
    .sort(
      (left, right) =>
        (left.homePreviewOrder ?? 0) - (right.homePreviewOrder ?? 0),
    );
  const recentTransactions =
    homePreview.length > 0
      ? homePreview
      : transactions.filter(item => item.status === 'COMPLETED').slice(0, 2);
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
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.homeScroll}
          contentContainerStyle={styles.homeScrollContent}
        >
          <View style={styles.hero}>
            <View style={styles.heroOverscrollFill} />
            <View style={styles.homeHeader}>
              <View style={styles.accountDetails}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    copiedField === 'kliq'
                      ? 'Kliq ID kopyalandı'
                      : `Kliq ID kopyala: ${parentInfo.parentId}`
                  }
                  onPress={() => handleCopy('kliq', parentInfo.parentId)}
                  style={styles.accountLine}
                  hitSlop={6}
                >
                  <Text style={styles.accountId} numberOfLines={1}>
                    Kliq ID: {parentInfo.parentId}
                  </Text>
                  {renderCopyIcon(copiedField === 'kliq')}
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`IBAN paylaş: ${formattedIban}`}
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
                    ? 'Bildirimler, okunmamış bildirim var'
                    : 'Bildirimler'
                }
                onPress={() => navigation.navigate('Notifications')}
                style={styles.bellButton}
              >
                <Image
                  source={require('../../assets/icons/bell.png')}
                  style={styles.bellIcon}
                  resizeMode="contain"
                  tintColor={colors.onInk}
                />
                {hasUnread ? <View style={styles.bellBadge} /> : null}
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Profil: ${parentInfo.fullName}`}
                onPress={() => setProfileOpen(true)}
                style={styles.profileCircle}
                hitSlop={6}
              >
                <Text style={styles.profileInitial}>{parentInitials}</Text>
              </Pressable>
            </View>
            <Text style={styles.balanceLabel}>Toplam Bakiye</Text>
            <Text
              style={styles.balance}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
            >
              {parentInfo.formattedTotalBalance ??
                formatBalance(parentInfo.totalBalance)}
            </Text>
          </View>

          <View style={[styles.homeContent, { paddingHorizontal: pagePad }]}>
            <View style={styles.quickActions}>
              {quickActions.map(action => (
                <View key={action.label} style={styles.quickAction}>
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

            <PromoSlider
              slides={promoSlides}
              sideInset={PROMO_SIDE_INSET}
              paused={selectedPromo != null}
              onPressSlide={slide => setSelectedPromo(slide)}
            />

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} numberOfLines={1}>
                Hesap Hareketlerim
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('Transactions')}
                hitSlop={8}
              >
                <View style={styles.linkRow}>
                  <Text style={styles.link}>Tümünü Gör</Text>
                  <Icon
                    name="arrow-forward"
                    size={14}
                    color={colors.link}
                  />
                </View>
              </Pressable>
            </View>
            {recentTransactions.map(item => (
              <TransactionRow
                key={item.id}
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
            ))}
          </View>
        </ScrollView>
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
        balanceValue={
          parentInfo.formattedTotalBalance ??
          formatBalance(parentInfo.totalBalance)
        }
        rows={[
          {
            id: 'kliq',
            label: 'Kliq ID',
            value: parentInfo.parentId,
            copyValue: parentInfo.parentId,
          },
          {
            id: 'iban',
            label: 'IBAN',
            value: formattedIban,
            copyValue: iban || undefined,
            onShare: iban
              ? () => {
                  void shareIbanDetails(parentInfo.fullName, iban);
                }
              : undefined,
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
        primaryLabel="Tamam"
        onPrimary={() => setSelectedPromo(null)}
        onRequestClose={() => setSelectedPromo(null)}
      />
    </View>
  );
}
