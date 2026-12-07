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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    width: 22,
    height: 16,
  },
  heading: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '600',
  },
  headerSide: {
    width: 40,
    height: 40,
  },
  list: {
    flex: 1,
    backgroundColor: colors.pageAlt,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 24,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 22,
  },
  row: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
    gap: 6,
  },
  title: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  bodyText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  time: {
    color: colors.mutedSoft,
    fontSize: 11,
    marginTop: 2,
  },
});
