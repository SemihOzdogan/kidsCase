import React, { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Skeleton } from '@/shared/components/Skeleton';
import { TransactionRowSkeleton } from '@/shared/components/Skeleton/TransactionRowSkeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { ms } from '@/shared/layout';
import type { ColorTokens } from '@/shared/theme';

const HOME_SIDE_PADDING = 16;

export function HomeSkeleton() {
  const { width } = useWindowDimensions();
  const { colors } = useAppTheme();
  const pagePad = ms(HOME_SIDE_PADDING, 0.5, width);
  const styles = useMemo(
    () => createStyles(width, colors),
    [width, colors],
  );
  const quickSize = Math.min(
    ms(72, 0.5, width),
    Math.floor((width - ms(32, 0.5, width) - ms(36, 0.5, width)) / 4),
  );

  return (
    <SafeAreaView edges={['top']} style={styles.main}>
      <View style={styles.hero}>
        <View style={styles.header}>
          <View style={styles.accountDetails}>
            <Skeleton width="55%" height={12} radius={6} />
            <Skeleton width="78%" height={12} radius={6} />
          </View>
          <Skeleton width={36} height={36} radius={18} />
          <Skeleton width={36} height={36} radius={18} />
        </View>
        <Skeleton width={110} height={12} radius={6} style={styles.balanceLabel} />
        <Skeleton width="62%" height={34} radius={10} />
      </View>

      <View style={[styles.content, { paddingHorizontal: pagePad }]}>
        <View style={styles.quickActions}>
          {Array.from({ length: 4 }, (_, index) => (
            <View key={index} style={[styles.quickAction, { width: quickSize }]}>
              <Skeleton width={40} height={40} radius={20} />
              <Skeleton width="80%" height={10} radius={5} />
            </View>
          ))}
        </View>

        <Skeleton height={120} radius={18} style={styles.promo} />

        <Skeleton width="48%" height={16} style={styles.sectionHeader} />
        <View style={styles.txList}>
          <TransactionRowSkeleton count={4} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function createStyles(width: number, colors: ColorTokens) {
  return StyleSheet.create({
    main: { flex: 1, backgroundColor: colors.ink },
    hero: {
      backgroundColor: colors.ink,
      paddingHorizontal: ms(18, 0.5, width),
      paddingTop: ms(18, 0.5, width),
      paddingBottom: ms(42, 0.5, width),
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: ms(34, 0.5, width),
      gap: ms(10, 0.5, width),
    },
    accountDetails: {
      flex: 1,
      gap: ms(10, 0.5, width),
    },
    balanceLabel: {
      marginBottom: 12,
    },
    content: {
      flex: 1,
      backgroundColor: colors.pageAlt,
      paddingTop: 8,
      paddingBottom: 20,
    },
    quickActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 18,
      marginTop: 8,
    },
    quickAction: {
      alignItems: 'center',
      gap: 8,
    },
    promo: {
      marginBottom: 18,
    },
    sectionHeader: {
      marginBottom: 10,
    },
    txList: {
      flex: 1,
    },
  });
}
