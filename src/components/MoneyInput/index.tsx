import React, { useMemo, useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  applyMoneyInputChange,
  formatMoneyInput,
} from '../../utils/money';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Text, TextInput } from '../AppText';
import { createStyles } from './styles';

type Props = {
  label: string;
  value: string;
  onChangeValue: (formatted: string) => void;
  style?: StyleProp<ViewStyle>;
  editable?: boolean;
  accessibilityLabel?: string;
  /** Background behind the floating label (match the surface the field sits on). */
  labelSurfaceColor?: string;
};

export function MoneyInput({
  label,
  value,
  onChangeValue,
  style,
  editable = true,
  accessibilityLabel,
  labelSurfaceColor,
}: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [focused, setFocused] = useState(false);
  const display = formatMoneyInput(value);
  const disabled = !editable;

  return (
    <View
      style={[
        styles.field,
        focused && !disabled && styles.fieldFocused,
        disabled && styles.fieldDisabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          { backgroundColor: labelSurfaceColor ?? colors.white },
          disabled && styles.labelDisabled,
        ]}
      >
        {label}
      </Text>
      <TextInput
        value={display}
        onChangeText={text =>
          onChangeValue(applyMoneyInputChange(display, text))
        }
        onFocus={() => setFocused(true)}
        onBlur={() => {
          setFocused(false);
          onChangeValue(formatMoneyInput(value));
        }}
        keyboardType="number-pad"
        editable={editable}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled }}
        style={[styles.input, disabled && styles.inputDisabled]}
      />
    </View>
  );
}
