import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(16,30,38,0.45)',
    justifyContent: 'center',
    padding: 24,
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
    gap: 12,
    zIndex: 1,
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
    color: colors.ink,
  },
  errorIconText: {
    color: colors.danger,
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    color: colors.ink,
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
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
});
