import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const switchColors = {
  trackFalse: '#D1D5DE',
  trackTrue: colors.greenDeep,
  thumb: colors.white,
} as const;

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  missing: { color: colors.muted, padding: 20 },
  segment: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: colors.greenDeep,
    borderRadius: 14,
    padding: 4,
    flexDirection: 'row',
  },
  segmentItem: {
    flex: 1,
    minHeight: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  segmentItemActive: { backgroundColor: colors.white },
  segmentText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  segmentTextActive: { color: colors.ink },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  sectionLabel: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  group: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    minHeight: 64,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowCopy: { flex: 1, gap: 4 },
  rowTitle: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  rowDescription: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  limitBox: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  limitLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  limitInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    minHeight: 48,
    paddingHorizontal: 14,
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    backgroundColor: colors.white,
  },
});
