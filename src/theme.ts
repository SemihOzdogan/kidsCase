export type ThemeMode = 'light' | 'dark';

export interface ColorTokens {
  ink: string;
  green: string;
  mintBright: string;
  greenDeep: string;
  darkGreen: string;
  /** Card / elevated surface (light: white, dark: navy panel). */
  white: string;
  /** Explicit surface alias — same value as `white`. */
  surface: string;
  /** Text/icons on ink or other dark brand surfaces. */
  onInk: string;
  /** Primary body text on page backgrounds. */
  textPrimary: string;
  page: string;
  pageAlt: string;
  operationsPage: string;
  muted: string;
  mutedSoft: string;
  navInactive: string;
  navActive: string;
  border: string;
  danger: string;
  dangerSoft: string;
  expense: string;
  expenseAlt: string;
  mintSoft: string;
  mintIcon: string;
  iconWash: string;
  txIconBg: string;
  yellow: string;
  yellowInk: string;
  cardShadow: string;
  link: string;
  promoMid: string;
  accentTeal: string;
  /** Profile / sheet secondary surface. */
  sheet: string;
}

export const lightColors: ColorTokens = {
  ink: '#242A46',
  green: '#05D989',
  mintBright: '#40FFB4',
  greenDeep: '#00D67D',
  darkGreen: '#08794F',
  white: '#FFFFFF',
  surface: '#FFFFFF',
  onInk: '#FFFFFF',
  textPrimary: '#242A46',
  page: '#F7F8FB',
  pageAlt: '#F8F8FC',
  operationsPage: '#F8F7FC',
  muted: '#7A8190',
  mutedSoft: '#8C92A0',
  navInactive: '#78818E',
  navActive: '#20C995',
  border: '#E1E4EA',
  danger: '#E5484D',
  dangerSoft: '#FCE8E8',
  expense: '#D05D63',
  expenseAlt: '#9D444A',
  mintSoft: '#E8F8F1',
  mintIcon: '#DDF8EF',
  iconWash: '#E8ECF4',
  txIconBg: '#EEF3FE',
  yellow: '#F6DF4A',
  yellowInk: '#443F21',
  cardShadow: '#252B46',
  link: '#7345C6',
  promoMid: '#8B6EE5',
  accentTeal: '#45D9AD',
  sheet: '#EBEEF4',
};

export const darkColors: ColorTokens = {
  ink: '#0E1220',
  green: '#05D989',
  mintBright: '#40FFB4',
  greenDeep: '#00D67D',
  darkGreen: '#2ECC8A',
  white: '#1C2438',
  surface: '#1C2438',
  onInk: '#FFFFFF',
  textPrimary: '#EEF1F8',
  page: '#121826',
  pageAlt: '#161D2E',
  operationsPage: '#161D2E',
  muted: '#9AA3B5',
  mutedSoft: '#8B93A5',
  navInactive: '#8B93A5',
  navActive: '#20C995',
  border: '#2A3348',
  danger: '#FF6B6F',
  dangerSoft: '#3A1C1E',
  expense: '#E07A7F',
  expenseAlt: '#C96A70',
  mintSoft: '#14352C',
  mintIcon: '#1A3F34',
  iconWash: '#232B3D',
  txIconBg: '#1E2740',
  yellow: '#F6DF4A',
  yellowInk: '#2A2614',
  cardShadow: '#000000',
  link: '#9B7AE8',
  promoMid: '#A78BFA',
  accentTeal: '#45D9AD',
  sheet: '#1A2234',
};

/** Default light palette — prefer `useAppTheme().colors` for theme-aware UI. */
export const colors: ColorTokens = lightColors;

export function getColors(mode: ThemeMode): ColorTokens {
  return mode === 'dark' ? darkColors : lightColors;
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

/** Figma text styles — sizes + RN fontWeight (AppText maps to Urbanist). */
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
