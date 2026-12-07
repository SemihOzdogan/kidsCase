import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.pageAlt },
  content: { paddingHorizontal: 20, paddingBottom: 24 },
  missing: {
    color: colors.muted,
    fontSize: 15,
    padding: 20,
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.mintSoft,
    borderRadius: 18,
    padding: 16,
    marginTop: 8,
    marginBottom: 22,
  },
  summaryCopy: { flex: 1, gap: 6 },
  iban: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  balance: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  sectionLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  group: {
    backgroundColor: colors.white,
    borderRadius: 16,
    marginBottom: 22,
    overflow: 'hidden',
  },
  row: {
    minHeight: 54,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
    paddingRight: 12,
  },
  chevron: {
    color: colors.ink,
    fontSize: 26,
    lineHeight: 28,
    fontWeight: '300',
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: colors.pageAlt,
  },
});
