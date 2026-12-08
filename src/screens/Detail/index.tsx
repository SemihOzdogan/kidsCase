import React, { useMemo } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { ScreenHeader } from '../../components/ScreenHeader';
import { TransactionDirectionIcon } from '../../components/TransactionDirectionIcon';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getTransactionById } from '../../services';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Detail'>;

const kliqLogo = require('../../assets/images/kliqLogo.png');
const kliqLogoDark = require('../../assets/images/dark/kliqLogo.png');
const fastTcmbLogo = require('../../assets/images/fastTcmbLogo.png');
const fastTcmbLogoDark = require('../../assets/images/dark/fastTcmbLogo.png');
const homeIcon = require('../../assets/icons/home.png');

export function Detail({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const transactionId = route.params.transactionId;
  const {
    data: item,
    loading,
    error,
    reload,
  } = useServiceQuery(() => getTransactionById(transactionId), [transactionId]);

  const homeButton = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ana sayfa"
      hitSlop={8}
      onPress={() => navigation.navigate('Home')}
      style={styles.homeButton}
    >
      <Image
        source={homeIcon}
        style={styles.homeIcon}
        resizeMode="contain"
        tintColor={colors.textPrimary}
        accessibilityIgnoresInvertColors
      />
    </Pressable>
  );

  if (loading || error) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ScreenHeader
          title="İşlem Detayı"
          onBack={() => navigation.goBack()}
          right={homeButton}
        />
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ScreenHeader
          title="İşlem Detayı"
          onBack={() => navigation.goBack()}
          right={homeButton}
        />
        <Text style={styles.missing}>İşlem bulunamadı.</Text>
      </View>
    );
  }

  const income = item.amountInKurus > 0;
  const totalText =
    item.formattedTotal ??
    `${(item.totalInKurus / 100).toLocaleString('tr-TR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} TL`;

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <ScreenHeader
        title="İşlem Detayı"
        onBack={() => navigation.goBack()}
        right={homeButton}
      />
      <View style={styles.body}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryIcon}>
                <TransactionDirectionIcon
                  income={income}
                  kind={item.icon}
                  size={22}
                />
              </View>
              <View style={styles.summaryCopy}>
                <Text style={styles.summaryTitle} numberOfLines={1}>
                  {item.headline ?? item.title}
                </Text>
                <Text style={styles.summarySubtitle} numberOfLines={2}>
                  {item.subheadline ?? item.category}
                </Text>
              </View>
            </View>

            <View style={styles.rows}>
              {item.detailRows.map((row, index) => (
                <View key={`${row.label}-${index}`} style={styles.row}>
                  <Text style={styles.label}>{row.label}</Text>
                  <Text style={styles.colon}>:</Text>
                  <Text style={styles.value}>{row.value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tutar</Text>
              <Text style={styles.totalColon}>:</Text>
              <Text style={styles.totalValue}>{totalText}</Text>
            </View>
          </View>
        </ScrollView>

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom, 10) },
          ]}
        >
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              style={[styles.actionButton, styles.receiptButton]}
              onPress={() =>
                Alert.alert('Dekont', 'Dekont görüntüleme yakında eklenecek.')
              }
            >
              <Text style={[styles.actionLabel, styles.receiptLabel]}>
                Dekont Görüntüle
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={[styles.actionButton, styles.repeatButton]}
              onPress={() =>
                Alert.alert('Tekrarla', 'İşlemi tekrarlama yakında eklenecek.')
              }
            >
              <Text style={styles.actionLabel}>Tekrarla</Text>
            </Pressable>
          </View>

          <View style={styles.footer}>
            <Image
              source={isDark ? kliqLogoDark : kliqLogo}
              style={styles.kliqLogo}
              resizeMode="contain"
              accessibilityLabel="Kliq"
              accessibilityIgnoresInvertColors
            />
            <Image
              source={isDark ? fastTcmbLogoDark : fastTcmbLogo}
              style={styles.fastLogo}
              resizeMode="contain"
              accessibilityLabel="FAST TCMB"
              accessibilityIgnoresInvertColors
            />
          </View>
        </View>
      </View>
    </View>
  );
}
