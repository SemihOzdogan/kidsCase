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
import childrenMock from '../../mock-data/children.json';
import { hasRegisteredChildren } from '../../mock-data/family';
import {
  formatAmount,
  formatBalance,
  formatDay,
  transactions,
} from '../../../transactions';
import { BottomNav } from '../../components/BottomNav';
import { PromoSlider } from '../../components/PromoSlider';
import { Text } from '../../components/AppText';
import { ms } from '../../layout';
import type { KidsStackParamList } from '../../navigation/types';
import { copyText } from '../../utils/clipboard';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Home'>;
type CopiedField = 'kliq' | 'iban' | null;

const { parentInfo } = childrenMock;
const HOME_SIDE_PADDING = 16;
const PROMO_SIDE_INSET = 7;
const COPY_FEEDBACK_MS = 1400;

export function Home({ navigation }: Props) {
  const { width: windowWidth } = useWindowDimensions();
  const pagePad = ms(HOME_SIDE_PADDING, 0.5, windowWidth);
  const styles = useMemo(
    () => createStyles(windowWidth),
    [windowWidth],
  );
  const [copiedField, setCopiedField] = useState<CopiedField>(null);
  const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyResetRef.current) {
        clearTimeout(copyResetRef.current);
      }
    };
  }, []);

  const completedTransactions = transactions.filter(
    item => item.status === 'COMPLETED',
  );
  const recentTransactions = [
    ...completedTransactions.filter(item => item.amountInKurus < 0).slice(0, 1),
    ...completedTransactions.filter(item => item.amountInKurus > 0).slice(0, 1),
  ];
  const parentInitials =
    parentInfo.initials ??
    parentInfo.fullName
      .split(' ')
      .map(part => part[0])
      .slice(0, 2)
      .join('');
  const iban = parentInfo.iban ?? '';
  const formattedIban = iban
    ? iban.replace(/(.{4})/g, '$1 ').trim()
    : '—';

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
                  accessibilityLabel={
                    copiedField === 'iban'
                      ? 'IBAN kopyalandı'
                      : `IBAN kopyala: ${formattedIban}`
                  }
                  disabled={!iban}
                  onPress={() => handleCopy('iban', iban)}
                  style={styles.accountLine}
                  hitSlop={6}
                >
                  <Text style={styles.accountId} numberOfLines={1}>
                    {formattedIban}
                  </Text>
                  {renderCopyIcon(copiedField === 'iban')}
                </Pressable>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Bildirimler"
                onPress={() => navigation.navigate('Notifications')}
                style={styles.bellButton}
              >
                <Image
                  source={require('../../assets/icons/bell.png')}
                  style={styles.bellIcon}
                  resizeMode="contain"
                />
              </Pressable>
              <View style={styles.profileCircle}>
                <Text style={styles.profileInitial}>{parentInitials}</Text>
              </View>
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
              {[
                { label: 'Yükle', icon: '+' },
                { label: 'Gönder', icon: '↑' },
                { label: 'İste', icon: '↓' },
                { label: 'Öde', icon: '−' },
              ].map(action => (
                <View key={action.label} style={styles.quickAction}>
                  <Text style={styles.quickIconText}>{action.icon}</Text>
                  <Text style={styles.quickLabel} numberOfLines={1}>
                    {action.label}
                  </Text>
                </View>
              ))}
            </View>

            <PromoSlider
              sideInset={PROMO_SIDE_INSET}
              onPressSlide={() =>
                navigation.navigate(
                  hasRegisteredChildren() ? 'FamilyList' : 'Onboarding',
                )
              }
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
                <Text style={styles.link}>Tümünü Gör →</Text>
              </Pressable>
            </View>
            {recentTransactions.map(item => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() =>
                  navigation.navigate('Detail', { transactionId: item.id })
                }
                style={styles.transactionRow}
              >
                <View
                  style={[
                    styles.transactionIcon,
                    item.amountInKurus > 0 && styles.incomeIcon,
                  ]}
                >
                  <Text
                    style={[
                      styles.transactionIconText,
                      item.amountInKurus > 0 && styles.incomeText,
                    ]}
                  >
                    {item.amountInKurus > 0 ? '↓' : '↗'}
                  </Text>
                </View>
                <View style={styles.transactionCopy}>
                  <Text numberOfLines={1} style={styles.rowTitle}>
                    {item.title}
                  </Text>
                  <Text style={styles.secondary} numberOfLines={1}>
                    {item.amountInKurus > 0
                      ? 'Bankadan para yükleme'
                      : 'Giden para'}
                  </Text>
                </View>
                <View style={styles.transactionMeta}>
                  <Text style={styles.transactionDate} numberOfLines={1}>
                    {formatDay(item.day)} · {item.time}
                  </Text>
                  <Text
                    style={[
                      styles.transactionAmount,
                      item.amountInKurus > 0 && styles.incomeText,
                    ]}
                    numberOfLines={1}
                  >
                    {formatAmount(item.amountInKurus)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
      <BottomNav
        active="Home"
        onNavigate={route => navigation.navigate(route)}
      />
    </View>
  );
}

