import React from 'react';
import { Image } from 'react-native';
import { styles } from './styles';

const promoGradientImage = require('@/shared/assets/images/promoGradient.png');

export function PromoGradient() {
  return (
    <Image
      source={promoGradientImage}
      style={styles.gradientImage}
      resizeMode="stretch"
      pointerEvents="none"
      accessibilityIgnoresInvertColors
    />
  );
}
