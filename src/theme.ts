export const colors = {
  ink: '#242A46',
  green: '#05D989',
  mintBright: '#40FFB4',
  greenDeep: '#00D67D',
  darkGreen: '#08794F',
  white: '#FFFFFF',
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
};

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
