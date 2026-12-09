import React, { useMemo } from 'react';
import {
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { formatAmount } from '../../../transactions';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Text } from '../AppText';
import {
  TransactionDirectionIcon,
  type TransactionIconKind,
} from '../TransactionDirectionIcon';
import { createStyles } from './styles';

export type TransactionRowProps = {
  category: string;
  title: string;
  date: string;
  /** Signed amount in kuruş (positive = income). */
  amountInKurus: number;
  icon?: TransactionIconKind | string | null;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function TransactionRow({
  category,
  title,
  date,
  amountInKurus,
  icon,
  onPress,
  style,
}: TransactionRowProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const income = amountInKurus > 0;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.row, style]}
    >
      <View style={styles.iconWrap}>
        <TransactionDirectionIcon income={income} kind={icon} size={24} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.category} numberOfLines={1}>
          {category}
        </Text>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>
      <View style={styles.meta}>
        <Text style={styles.date} numberOfLines={1}>
          {date}
        </Text>
        <Text
          style={[styles.amount, income && styles.amountIncome]}
          numberOfLines={1}
        >
          {formatAmount(amountInKurus)}
        </Text>
      </View>
    </Pressable>
  );
}
