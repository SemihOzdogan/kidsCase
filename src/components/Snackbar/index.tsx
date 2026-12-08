import React, { useEffect, useMemo } from 'react';
import {
  Image,
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../AppText';
import { Icon } from '../Icon';
import { useAppTheme } from '../../hooks/useAppTheme';
import { createStyles } from './styles';

const successIcon = require('../../assets/icons/success.png');

export const SNACKBAR_DURATION_MS = 4000;

type Props = {
  visible: boolean;
  title: string;
  message: string;
  onDismiss: () => void;
  durationMs?: number;
  position?: 'top' | 'bottom' | 'inline';
  offset?: number;
  style?: StyleProp<ViewStyle>;
};

export function Snackbar({
  visible,
  title,
  message,
  onDismiss,
  durationMs = SNACKBAR_DURATION_MS,
  position = 'bottom',
  offset = 0,
  style,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const inline = position === 'inline';

  useEffect(() => {
    if (!visible || durationMs <= 0) {
      return;
    }
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [visible, durationMs, onDismiss]);

  if (!visible) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        inline
          ? styles.hostInline
          : [
              styles.host,
              position === 'top' ? styles.hostTop : styles.hostBottom,
              position === 'top'
                ? { top: Math.max(insets.top, 8) + offset }
                : { bottom: Math.max(insets.bottom, 8) + offset },
            ],
        style,
      ]}
    >
      <View
        style={styles.bar}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
      >
        <Image
          source={successIcon}
          style={styles.icon}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
        <View style={styles.copy}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kapat"
          hitSlop={8}
          onPress={onDismiss}
          style={styles.close}
        >
          <Icon name="close" size={16} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}
