import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: colors.pageAlt,
  },
  body: {
    flex: 1,
    backgroundColor: colors.pageAlt,
  },
  headerSafe: {
    backgroundColor: colors.ink,
  },
  header: {
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '600',
  },
  list: {
    flex: 1,
    backgroundColor: colors.pageAlt,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 12,
  },
  cardItem: {
    minHeight: 185,
    justifyContent: 'space-between',
    backgroundColor: colors.ink,
    borderRadius: 18,
    padding: 20,
    marginBottom: 14,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardBrand: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  cardStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  cardStatus: {
    color: '#43E6B0',
    fontSize: 10,
    fontWeight: '700',
  },
  cardNumber: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: 1,
  },
  cardBottom: { gap: 4 },
  cardName: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },
  cardLimit: {
    color: '#B9C1D2',
    fontSize: 11,
  },
  empty: {
    marginTop: 48,
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
