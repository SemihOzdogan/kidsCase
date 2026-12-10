import React, { useMemo } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/shared/components/AppText';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';

export function HistorySkeleton() {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafe}>
        <StatusBar barStyle="light-content" />
        <View style={styles.header}>
          <Text style={styles.heading}>{t('history.title')}</Text>
        </View>
      </SafeAreaView>
      <View style={styles.list}>
        {Array.from({ length: 7 }, (_, index) => (
          <View key={index} style={styles.row}>
            <Skeleton width={40} height={40} radius={12} />
            <Skeleton width="48%" height={15} />
            <View style={styles.spacer} />
            <Skeleton width={14} height={22} radius={4} />
          </View>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: { flex: 1 },
    headerSafe: {
      backgroundColor: colors.ink,
    },
    header: {
      height: 62,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heading: {
      color: colors.onInk,
      fontSize: 22,
      fontWeight: '600',
    },
    list: {
      flex: 1,
      backgroundColor: colors.pageAlt,
      paddingHorizontal: 24,
      paddingTop: 18,
    },
    row: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 11,
      paddingHorizontal: 13,
      borderRadius: 15,
      marginBottom: 10,
      backgroundColor: colors.white,
    },
    spacer: { flex: 1 },
  });
}
