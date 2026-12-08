import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';

type Props = {
  style?: StyleProp<ViewStyle>;
};

export function LoadingState({ style }: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.pageAlt,
        },
      }),
    [colors],
  );

  return (
    <View style={[styles.container, style]}>
      <ActivityIndicator size="large" color={colors.textPrimary} />
    </View>
  );
}
