import React from 'react';
import {
  StyleSheet,
  Text as RNText,
  TextInput as RNTextInput,
  type StyleProp,
  type TextProps,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import { fontFamilyForWeight, fonts } from '@/shared/theme';

function resolveUrbanistStyle(
  style: StyleProp<TextStyle> | undefined,
): StyleProp<TextStyle> {
  const flat = StyleSheet.flatten(style) ?? {};
  const hasCustomFamily =
    typeof flat.fontFamily === 'string' && flat.fontFamily.length > 0;

  return [
    { fontFamily: fonts.regular },
    style,
    {
      fontFamily: hasCustomFamily
        ? flat.fontFamily
        : fontFamilyForWeight(flat.fontWeight),
      fontWeight: 'normal',
    },
  ];
}

export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={resolveUrbanistStyle(style)} />;
}

export function TextInput({ style, ...props }: TextInputProps) {
  return <RNTextInput {...props} style={resolveUrbanistStyle(style)} />;
}
