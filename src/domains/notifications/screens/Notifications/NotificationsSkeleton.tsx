import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Skeleton } from '@/shared/components/Skeleton';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type { ColorTokens } from '@/shared/theme';

export function NotificationsSkeleton() {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.root}>
      {Array.from({ length: 6 }, (_, index) => (
        <View key={index} style={styles.row}>
          <Skeleton width={40} height={40} radius={20} />
          <View style={styles.copy}>
            <Skeleton width="72%" height={14} />
            <Skeleton width="92%" height={12} />
            <Skeleton width="34%" height={11} />
          </View>
        </View>
      ))}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
      paddingHorizontal: 24,
      paddingTop: 18,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
      backgroundColor: colors.white,
      borderRadius: 16,
      padding: 14,
      marginBottom: 10,
    },
    copy: {
      flex: 1,
      gap: 8,
    },
  });
}
