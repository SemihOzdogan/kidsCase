import type { ImageStyle, StyleProp } from 'react-native';

export interface PromoSlide {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
}

export interface PromoIllustrationProps {
  style?: StyleProp<ImageStyle>;
}

export interface PromoSliderProps {
  slides: PromoSlide[];
  sideInset?: number;
  paused?: boolean;
  onPressSlide?: (slide: PromoSlide) => void;
}
