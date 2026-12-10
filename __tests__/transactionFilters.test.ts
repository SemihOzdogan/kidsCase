import {
  matchesTransactionFilters,
  normalizeKindLabel,
} from '@/domains/transactions/components/TransactionFilters';

describe('matchesTransactionFilters', () => {
  const bank = {
    day: '2025-03-16',
    category: 'Bankadan para yükleme',
    categoryCode: 'BANK_TOPUP',
    amountInKurus: 240000,
    type: 'INCOME',
    icon: 'bank',
  };
  const coffee = {
    day: '2025-03-16',
    category: 'Giden para',
    categoryCode: 'OUTGOING',
    amountInKurus: -9000,
    type: 'EXPENSE',
    icon: 'outgoing',
  };

  it('keeps all rows for ALL', () => {
    expect(
      matchesTransactionFilters(bank, {
        kind: 'ALL',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
    expect(
      matchesTransactionFilters(coffee, {
        kind: 'ALL',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
  });

  it('filters by money in / money out', () => {
    expect(
      matchesTransactionFilters(bank, {
        kind: 'INCOMING',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
    expect(
      matchesTransactionFilters(coffee, {
        kind: 'INCOMING',
        startDay: '',
        endDay: '',
      }),
    ).toBe(false);
    expect(
      matchesTransactionFilters(coffee, {
        kind: 'OUTGOING',
        startDay: '',
        endDay: '',
      }),
    ).toBe(true);
    expect(
      matchesTransactionFilters(bank, {
        kind: 'OUTGOING',
        startDay: '',
        endDay: '',
      }),
    ).toBe(false);
  });

  it('ignores invalid date drafts', () => {
    expect(
      matchesTransactionFilters(bank, {
        kind: 'ALL',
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
