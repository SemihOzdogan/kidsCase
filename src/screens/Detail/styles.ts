import { StyleSheet } from 'react-native';
import { colors } from '../../theme';

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  list: { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 4 },
  card: {
    padding: 20,
    borderRadius: 18,
    backgroundColor: colors.white,
    gap: 12,
    maxHeight: '95%',
  },
  label: { color: '#566171', fontSize: 13 },
  value: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
    flexShrink: 1,
  },
  total: {
    fontSize: 29,
    color: colors.ink,
    fontWeight: '700',
  },
  credit: { color: colors.darkGreen },
  option: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D2D9DD',
  },
});
