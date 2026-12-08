import { Platform, StyleSheet } from 'react-native';
import { colors } from '../../theme';

const barBackground = Platform.OS === 'ios' ? '#D1D3D9' : '#E8EAED';
/** Solid fill behind translucent keyboard — must not be brand green. */
const shieldBackground = Platform.OS === 'ios' ? '#C8CCD2' : colors.pageAlt;

export const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    elevation: 1000,
  },
  shield: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: shieldBackground,
  },
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: barBackground,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    minHeight: 44,
    paddingHorizontal: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Platform.OS === 'ios' ? '#B0B3B8' : colors.border,
    backgroundColor: barBackground,
  },
  spacer: {
    flex: 1,
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  buttonText: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
});
