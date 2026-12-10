import { StyleSheet } from 'react-native';
import type { ColorTokens } from '@/shared/theme';

export function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(16,30,38,0.45)',
      justifyContent: 'flex-end',
    },
    backdropDismiss: {
      ...StyleSheet.absoluteFill,
    },
    sheet: {
      backgroundColor: colors.white,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 16,
      paddingTop: 18,
      gap: 12,
      zIndex: 1,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '800',
      textAlign: 'center',
      marginBottom: 2,
    },
    previewShell: {
      borderRadius: 16,
      overflow: 'hidden',
      backgroundColor: colors.white,
    },
    webview: {
      flex: 1,
      backgroundColor: '#FFFFFF',
    },
    loadingBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    actions: {
      gap: 4,
    },
    closeButton: {
      minHeight: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    closeLabel: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
  });
}
