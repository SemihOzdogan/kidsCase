import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    page: { flex: 1, backgroundColor: colors.pageAlt },
    flex: { flex: 1 },
    content: {
      flex: 1,
      paddingHorizontal: 20,
    },
    contentInner: {
      flexGrow: 1,
      gap: 18,
    },
    fieldGroup: {
      gap: 18,
    },
    gsmRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
    },
    countryWrap: {
      width: 118,
      position: 'relative',
    },
    phoneWrap: {
      flex: 1,
    },
    outlined: {
      minHeight: 56,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 14,
      backgroundColor: colors.white,
      justifyContent: 'center',
      paddingHorizontal: 14,
    },
    outlinedFocused: {
      borderColor: colors.textPrimary,
    },
    outlinedError: {
      borderColor: colors.danger,
      borderWidth: 1.5,
    },
    fieldError: {
      color: colors.danger,
      fontSize: 12,
      fontWeight: '600',
      marginTop: 6,
      marginLeft: 4,
    },
    floatingLabel: {
      position: 'absolute',
      top: -8,
      left: 10,
      paddingHorizontal: 4,
      backgroundColor: colors.pageAlt,
      color: colors.muted,
      fontSize: 12,
      fontWeight: '600',
      zIndex: 2,
      overflow: 'visible',
    },
    floatingLabelError: {
      color: colors.danger,
    },
    countryInner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    flag: {
      fontSize: 18,
    },
    countryCode: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
      flex: 1,
    },
    chevron: {
      color: colors.muted,
      fontSize: 12,
    },
    input: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '500',
      padding: 0,
      margin: 0,
    },
    footer: {
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 8,
      backgroundColor: colors.pageAlt,
    },
    pickerBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(16,30,38,0.45)',
      justifyContent: 'flex-end',
    },
    pickerSheet: {
      backgroundColor: colors.white,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingTop: 16,
      maxHeight: '70%',
    },
    pickerTitle: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 8,
      paddingHorizontal: 20,
    },
    pickerList: {
      paddingHorizontal: 12,
    },
    pickerRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
    },
    pickerRowActive: {
      backgroundColor: colors.mintSoft,
    },
    pickerName: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
    pickerDial: {
      color: colors.muted,
      fontSize: 14,
      fontWeight: '600',
    },
    pickerCancel: {
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 4,
    },
    pickerCancelText: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
