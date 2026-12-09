import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { ColorTokens } from '../../theme';
import { Skeleton } from './index';

type Props = {
  count?: number;
};

function Row({ styles }: { styles: ReturnType<typeof createStyles> }) {
  return (
    <View style={styles.row}>
      <Skeleton width={44} height={44} radius={22} />
      <View style={styles.copy}>
        <Skeleton width="42%" height={11} />
        <Skeleton width="68%" height={14} />
      </View>
      <View style={styles.meta}>
        <Skeleton width={72} height={11} />
        <Skeleton width={64} height={14} />
      </View>
    </View>
  );
}

export function TransactionRowSkeleton({ count = 4 }: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View>
      {Array.from({ length: count }, (_, index) => (
        <Row key={index} styles={styles} />
      ))}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.white,
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderRadius: 16,
      marginBottom: 10,
    },
    copy: {
      flex: 1,
      gap: 8,
    },
    meta: {
      alignItems: 'flex-end',
      gap: 8,
    },
  });
}
