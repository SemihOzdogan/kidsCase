import React, { useMemo } from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useKeyboardBottom } from '@/shared/hooks/useKeyboardBottom';
import { Text } from '@/shared/components/AppText';
import { createStyles } from './styles';
import type { KeyboardDoneAccessoryProps } from './types';
export type { KeyboardDoneAccessoryProps } from './types';

export function KeyboardDoneAccessory({ visible = true }: KeyboardDoneAccessoryProps) {
  const { t } = useTranslation();
  const { bottomOffset, keyboardOpen } = useKeyboardBottom();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!visible || !keyboardOpen) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <View style={[styles.shield, { height: Math.max(bottomOffset, 1) }]} />
      <View style={[styles.host, { bottom: bottomOffset }]}>
        <View style={styles.bar}>
          <View style={styles.spacer} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.ok')}
            onPress={() => {
              Keyboard.dismiss();
            }}
            style={styles.button}
            hitSlop={8}
          >
            <Text style={styles.buttonText}>{t('common.ok')}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
