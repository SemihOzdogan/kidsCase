import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Skeleton } from './index';
import { createTransactionRowStyles } from './styles';
import type { TransactionRowSkeletonProps } from './types';
export type { TransactionRowSkeletonProps } from './types';

function Row({
  styles,
}: {
  styles: ReturnType<typeof createTransactionRowStyles>;
}) {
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

export function TransactionRowSkeleton({ count = 4 }: TransactionRowSkeletonProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(
    () => createTransactionRowStyles(colors),
    [colors],
  );

  return (
    <View>
      {Array.from({ length: count }, (_, index) => (
        <Row key={index} styles={styles} />
      ))}
    </View>
  );
}
