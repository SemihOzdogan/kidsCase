import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

const SYSTEM_BLUE = '#007AFF';
const BACKDROP = 'rgba(0,0,0,0.45)';

export function createStyles(colors: ColorTokens) {
  const SHEET_BG = colors.white;
  const TOOLBAR_BG = colors.pageAlt;

  return StyleSheet.create({
    filters: {
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 12,
      gap: 14,
    },
    fieldWrap: {
      position: 'relative',
    },
    fieldWrapHalf: {
      flex: 1,
    },
    field: {
      borderWidth: 1,
      borderColor: colors.textPrimary,
      borderRadius: 14,
      paddingHorizontal: 16,
      minHeight: 52,
      backgroundColor: colors.pageAlt,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    fieldRow: {
      flexDirection: 'row',
      gap: 12,
    },
    floatingLabel: {
      position: 'absolute',
      top: -8,
      left: 12,
      zIndex: 2,
      paddingHorizontal: 6,
      backgroundColor: colors.pageAlt,
      color: colors.muted,
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
      overflow: 'hidden',
    },
    fieldText: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '500',
      flexShrink: 1,
      flex: 1,
    },
    fieldPlaceholder: {
      color: colors.mutedSoft,
      fontWeight: '500',
    },

    iosBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: BACKDROP,
    },
    iosDismiss: {
      flex: 1,
    },
    iosSheet: {
      backgroundColor: SHEET_BG,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
      overflow: 'hidden',
    },
    iosToolbar: {
      height: 44,
      backgroundColor: TOOLBAR_BG,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
    },
    toolbarSpacer: {
      flex: 1,
    },
    clearButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    clearText: {
      color: SYSTEM_BLUE,
      fontSize: 17,
      fontWeight: '400',
    },
    doneButton: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    doneText: {
      color: SYSTEM_BLUE,
      fontSize: 17,
      fontWeight: '600',
    },
    iosPicker: {
      width: '100%',
      backgroundColor: SHEET_BG,
    },

    androidBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: BACKDROP,
    },
    androidDismiss: {
      flex: 1,
    },
    androidSheet: {
      backgroundColor: SHEET_BG,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
      maxHeight: '70%',
    },
    androidToolbar: {
      minHeight: 48,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      backgroundColor: TOOLBAR_BG,
    },
    androidSheetTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      flex: 1,
      paddingRight: 12,
    },
    androidDone: {
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    androidKindList: {
      maxHeight: 360,
    },
    androidKindListContent: {
      paddingVertical: 6,
    },
    androidKindRow: {
      minHeight: 52,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    androidKindRowSelected: {
      backgroundColor: colors.mintSoft,
    },
    androidKindRowText: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '500',
      flex: 1,
    },
    androidKindRowTextSelected: {
      fontWeight: '700',
      color: colors.darkGreen,
    },
  });
}
