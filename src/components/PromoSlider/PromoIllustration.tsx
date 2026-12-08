import React from 'react';
import { Image, StyleProp, ImageStyle } from 'react-native';

const sliderPersonImage = require('../../assets/images/sliderPerson.png');

type PromoIllustrationProps = {
  style?: StyleProp<ImageStyle>;
};

export function PromoIllustration({ style }: PromoIllustrationProps) {
  return (
    <Image
      source={sliderPersonImage}
      style={style}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
