import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from '../../components/Skeleton';
import { TransactionRowSkeleton } from '../../components/Skeleton/TransactionRowSkeleton';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ColorTokens } from '../../theme';

type Props = {
  /** Extra top padding when header is overlaid. */
  contentTop?: number;
};

export function TransactionsSkeleton({ contentTop = 0 }: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.root, contentTop > 0 && { paddingTop: contentTop }]}>
      <View style={styles.filters}>
        <Skeleton height={44} radius={12} style={styles.filterField} />
        <View style={styles.dateRow}>
          <Skeleton height={44} radius={12} style={styles.dateField} />
          <Skeleton height={44} radius={12} style={styles.dateField} />
        </View>
      </View>
      <TransactionRowSkeleton count={6} />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      paddingHorizontal: 16,
      paddingTop: 8,
    },
    filters: {
      gap: 10,
      marginBottom: 14,
    },
    filterField: {
      backgroundColor: colors.white,
    },
    dateRow: {
      flexDirection: 'row',
      gap: 10,
    },
    dateField: {
      flex: 1,
      backgroundColor: colors.white,
    },
  });
}
