import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(16,30,38,0.45)',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    backdropWide: {
      paddingHorizontal: 14,
    },
    backdropDismiss: {
      ...StyleSheet.absoluteFill,
    },
    card: {
      backgroundColor: colors.white,
      borderRadius: 24,
      paddingHorizontal: 22,
      paddingTop: 28,
      paddingBottom: 22,
      zIndex: 1,
      overflow: 'hidden',
    },
    cardWide: {
      alignSelf: 'stretch',
    },
    cardBody: {
      gap: 12,
    },
    illustration: {
      alignSelf: 'center',
      width: 168,
      height: 144,
      marginBottom: 4,
    },
    icon: {
      width: 56,
      height: 56,
      borderRadius: 28,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
    },
    successIcon: {
      backgroundColor: colors.mintSoft,
    },
    errorIcon: {
      backgroundColor: colors.dangerSoft,
    },
    confirmIcon: {
      backgroundColor: colors.iconWash,
    },
    iconText: {
      fontSize: 28,
      fontWeight: '800',
      color: colors.textPrimary,
    },
    errorIconText: {
      color: colors.danger,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 22,
      fontWeight: '800',
      textAlign: 'center',
    },
    message: {
      color: colors.textPrimary,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
      opacity: 0.85,
      marginBottom: 4,
    },
    errorCode: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: '700',
      textAlign: 'center',
    },
    actions: {
      gap: 10,
      marginTop: 8,
    },
    secondary: {
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryText: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
