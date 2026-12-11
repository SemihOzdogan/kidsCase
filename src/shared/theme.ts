import { brand } from '@/brands';
import type { ColorTokens, ThemeMode } from '@/shared/theme/colorTokens';

export type { ColorTokens, ThemeMode } from '@/shared/theme/colorTokens';

export const lightColors: ColorTokens = brand.theme.light;
export const darkColors: ColorTokens = brand.theme.dark;
export const colors: ColorTokens = lightColors;

export function getColors(mode: ThemeMode): ColorTokens {
  return mode === 'dark' ? brand.theme.dark : brand.theme.light;
}

export const fonts = {
  thin: 'Urbanist-Thin',
  extraLight: 'Urbanist-ExtraLight',
  light: 'Urbanist-Light',
  regular: 'Urbanist-Regular',
  medium: 'Urbanist-Medium',
  semiBold: 'Urbanist-SemiBold',
  bold: 'Urbanist-Bold',
  extraBold: 'Urbanist-ExtraBold',
  black: 'Urbanist-Black',
  thinItalic: 'Urbanist-ThinItalic',
  extraLightItalic: 'Urbanist-ExtraLightItalic',
  lightItalic: 'Urbanist-LightItalic',
  italic: 'Urbanist-Italic',
  mediumItalic: 'Urbanist-MediumItalic',
  semiBoldItalic: 'Urbanist-SemiBoldItalic',
  boldItalic: 'Urbanist-BoldItalic',
  extraBoldItalic: 'Urbanist-ExtraBoldItalic',
  blackItalic: 'Urbanist-BlackItalic',
} as const;

export type FontWeightName = keyof typeof fonts;

const weightToFamily: Record<string, string> = {
  '100': fonts.thin,
  '200': fonts.extraLight,
  '300': fonts.light,
  '400': fonts.regular,
  normal: fonts.regular,
  '500': fonts.medium,
  '600': fonts.semiBold,
  '700': fonts.bold,
  bold: fonts.bold,
  '800': fonts.extraBold,
  '900': fonts.black,
};

export function fontFamilyForWeight(
  weight: string | number | undefined = '400',
) {
  return weightToFamily[String(weight)] ?? fonts.regular;
}

export function urbanist(
  weight: FontWeightName = 'regular',
): { fontFamily: string } {
  return { fontFamily: fonts[weight] };
}

export const type = {
  bodyXs: {
    fontSize: 10,
    lineHeight: 14,
    fontWeight: '400' as const,
  },
  bodyS: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
  },
  bodyM: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
} as const;
