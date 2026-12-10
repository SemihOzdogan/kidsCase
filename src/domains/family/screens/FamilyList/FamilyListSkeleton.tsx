import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';
import type { FamilyListSkeletonProps } from './types';

export function FamilyListSkeleton({ headerOffset }: FamilyListSkeletonProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={[styles.root, { paddingTop: headerOffset + 8 }]}>
      <Skeleton width={88} height={13} style={styles.sectionLabel} />
      {Array.from({ length: 4 }, (_, index) => (
        <View key={index} style={styles.card}>
          <Skeleton width={44} height={44} radius={22} />
          <View style={styles.copy}>
            <Skeleton width="58%" height={15} />
            <Skeleton width="40%" height={12} />
          </View>
          <Skeleton width={18} height={18} radius={4} />
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      paddingHorizontal: 20,
    },
    sectionLabel: {
      marginBottom: 12,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.white,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 14,
      marginBottom: 10,
    },
    copy: {
      flex: 1,
      gap: 8,
    },
  });
}
