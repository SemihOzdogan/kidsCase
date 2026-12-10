import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';
import type { ProfileDetailSkeletonProps } from './types';

function ActionRows({
  styles,
  count,
}: {
  styles: ReturnType<typeof createStyles>;
  count: number;
}) {
  return (
    <View style={styles.group}>
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={[styles.row, index < count - 1 && styles.rowDivider]}
        >
          <Skeleton width="58%" height={15} />
          <Skeleton width={18} height={18} radius={4} />
        </View>
      ))}
    </View>
  );
}

export function ProfileDetailSkeleton({ headerOffset }: ProfileDetailSkeletonProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.root, { paddingTop: headerOffset + 8 }]}>
      <View style={styles.summaryCard}>
        <Skeleton width={52} height={52} radius={26} />
        <View style={styles.summaryCopy}>
          <Skeleton width="78%" height={14} />
          <Skeleton width="46%" height={13} />
        </View>
      </View>

      <Skeleton width="52%" height={13} style={styles.sectionLabel} />
      <ActionRows styles={styles} count={3} />

      <Skeleton width="40%" height={13} style={styles.sectionLabel} />
      <ActionRows styles={styles} count={2} />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      paddingHorizontal: 20,
    },
    summaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.white,
      borderRadius: 16,
      padding: 16,
      marginBottom: 18,
    },
    summaryCopy: {
      flex: 1,
      gap: 8,
    },
    sectionLabel: {
      marginBottom: 10,
      marginTop: 4,
    },
    group: {
      backgroundColor: colors.white,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 16,
    },
    row: {
      minHeight: 54,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    rowDivider: {
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
    },
  });
}
