import React from 'react';
import { Keyboard, Pressable, View } from 'react-native';
import { useKeyboardBottom } from '../../hooks/useKeyboardBottom';
import { Text } from '../AppText';
import { styles } from './styles';

type Props = {
  visible?: boolean;
};

/**
 * Opaque shield under the translucent iOS keyboard + "Tamam" bar on top of it.
 */
export function KeyboardDoneAccessory({ visible = true }: Props) {
  const { bottomOffset, keyboardOpen } = useKeyboardBottom();

  if (!visible || !keyboardOpen) {
    return null;
  }

  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      {/* Covers Davet Gönder so it can't bleed through the keyboard */}
      <View style={[styles.shield, { height: Math.max(bottomOffset, 1) }]} />
      <View style={[styles.host, { bottom: bottomOffset }]}>
        <View style={styles.bar}>
          <View style={styles.spacer} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Klavyeyi kapat"
            onPress={() => {
              Keyboard.dismiss();
            }}
            style={styles.button}
            hitSlop={8}
          >
            <Text style={styles.buttonText}>Tamam</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
