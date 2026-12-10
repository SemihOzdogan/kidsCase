import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';

export function CardsSkeleton() {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      <Skeleton width={72} height={13} style={styles.sectionLabel} />
      {Array.from({ length: 2 }, (_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.top}>
            <Skeleton width={88} height={14} radius={7} />
            <Skeleton width={64} height={22} radius={11} />
          </View>
          <Skeleton width={42} height={28} radius={6} style={styles.chip} />
          <Skeleton width="72%" height={18} radius={8} />
          <View style={styles.holder}>
            <Skeleton width={34} height={34} radius={17} />
            <Skeleton width="46%" height={14} />
          </View>
          <Skeleton width="48%" height={24} radius={12} />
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
      paddingTop: 20,
      gap: 18,
    },
    sectionLabel: {
      marginBottom: -6,
    },
    card: {
      width: '100%',
      aspectRatio: 1.68,
      borderRadius: 22,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 14,
      backgroundColor: colors.white,
      gap: 14,
    },
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    chip: {
      marginTop: 4,
    },
    holder: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
  });
}
