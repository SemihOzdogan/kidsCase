import React from 'react';
import { Image, useWindowDimensions } from 'react-native';
import { createPromoIllustrationStyle } from './styles';

const sliderPersonImage = require('../../assets/images/sliderPerson.png');

export function PromoIllustration() {
  const { width } = useWindowDimensions();

  return (
    <Image
      source={sliderPersonImage}
      style={createPromoIllustrationStyle(width)}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
