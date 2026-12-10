import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';

export function DetailSkeleton() {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.summary}>
          <Skeleton width={44} height={44} radius={22} />
          <View style={styles.summaryCopy}>
            <Skeleton width="62%" height={15} />
            <Skeleton width="48%" height={12} />
          </View>
        </View>

        <View style={styles.rows}>
          {Array.from({ length: 5 }, (_, index) => (
            <View key={index} style={styles.row}>
              <Skeleton width="28%" height={13} />
              <Skeleton width="42%" height={13} />
            </View>
          ))}
        </View>

        <View style={styles.totalRow}>
          <Skeleton width={48} height={15} />
          <Skeleton width={96} height={18} />
        </View>
      </View>

      <View style={styles.actions}>
        <Skeleton height={48} radius={12} style={styles.action} />
        <Skeleton height={48} radius={12} style={styles.action} />
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      paddingHorizontal: 16,
      paddingTop: 12,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: 16,
      padding: 16,
      gap: 18,
    },
    summary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    summaryCopy: {
      flex: 1,
      gap: 8,
    },
    rows: {
      gap: 14,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: 8,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
    },
    actions: {
      marginTop: 20,
      gap: 10,
    },
    action: {
      backgroundColor: colors.white,
    },
  });
}
