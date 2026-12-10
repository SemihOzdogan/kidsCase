import React from 'react';
import { Image } from 'react-native';
import type { PromoIllustrationProps } from './types';
export type { PromoIllustrationProps } from './types';

const sliderPersonImage = require('@/shared/assets/images/sliderPerson.png');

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
