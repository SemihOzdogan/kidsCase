import { StyleSheet } from 'react-native';
import type { ColorTokens } from '../../theme';

/** iOS system blue for native toolbar actions */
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
      backgroundColor: colors.white,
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
      paddingBottom: 12,
    },
    androidDone: {
      alignSelf: 'flex-end',
      marginHorizontal: 16,
      marginBottom: 4,
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
  });
}
