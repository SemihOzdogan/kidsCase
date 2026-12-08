import {
  matchesTransactionFilters,
  normalizeKindLabel,
} from '../src/components/TransactionFilters';

describe('matchesTransactionFilters', () => {
  const bank = {
    day: '2025-03-16',
    category: 'Bankadan Para Yükleme',
    amountInKurus: 240000,
    type: 'INCOME',
    icon: 'bank',
  };
  const coffee = {
    day: '2025-03-16',
    category: 'Giden para',
    amountInKurus: -9000,
    type: 'EXPENSE',
    icon: 'outgoing',
  };

  it('keeps all rows for Tümü', () => {
    expect(
      matchesTransactionFilters(bank, {
        kind: 'Tümü',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
    expect(
      matchesTransactionFilters(coffee, {
        kind: 'Tümü',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
  });

  it('filters by işlem tipi category', () => {
    expect(
      matchesTransactionFilters(bank, {
        kind: 'Bankadan Para Yükleme',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
    expect(
      matchesTransactionFilters(coffee, {
        kind: 'Bankadan Para Yükleme',
        startDay: '',
        endDay: '',
      }),
    ).toBe(false);
  });

  it('ignores invalid date drafts', () => {
    expect(
      matchesTransactionFilters(bank, {
        kind: 'Tümü',
        startDay: 'Bankadan Para Yükleme',
        endDay: '',
      }),
    ).toBe(true);
  });

  it('normalizes turkish labels', () => {
    expect(normalizeKindLabel('Bankadan Para Yükleme')).toBe(
      'bankadan para yükleme',
    );
  });
});
