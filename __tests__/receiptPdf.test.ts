jest.mock('react-native-html-to-pdf', () => ({
  generatePDF: jest.fn(),
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: { open: jest.fn() },
}));

import { buildReceiptHtml } from '@/domains/transactions/utils/receiptPdf';
import type { NormalizedTransaction } from '@/shared/services/types';

const sample: NormalizedTransaction = {
  id: 'ptrx_1010',
  title: 'FAST',
  category: 'Giden Para Transferi',
  status: 'COMPLETED',
  day: '2025-02-02',
  time: '09:10',
  amountInKurus: -934000,
  feeInKurus: 1800,
  totalInKurus: 935800,
  headline: 'FAST',
  subheadline: 'Giden Para Transferi',
  formattedTotal: '9.358,00 TRY',
  detailRows: [
    { label: 'Alıcı Ad Soyad/Unvan', value: 'Selim <Fırat>' },
    { label: 'Tutar', value: '9.340,00 TRY' },
  ],
};

describe('buildReceiptHtml', () => {
  it('renders headline, total and escapes HTML in values', () => {
    const html = buildReceiptHtml(sample);

    expect(html).toContain('lang="tr"');
    expect(html).toContain('İşlem Dekontu');
    expect(html).toContain('FAST');
    expect(html).toContain('9.358,00 TRY');
    expect(html).toContain('Referans No: ptrx_1010');
    expect(html).toContain('Selim &lt;Fırat&gt;');
    expect(html).not.toContain('Selim <Fırat>');
  });
});

describe('i18n format helpers', () => {
  it('formats money with the active locale currency label', async () => {
    const { formatMoneyAmount } = require('@/shared/i18n/format');
    const { setAppLanguage } = require('@/shared/i18n');

    await setAppLanguage('tr');
    expect(formatMoneyAmount(1234.5)).toBe('1.234,50 TL');

    await setAppLanguage('en');
    expect(formatMoneyAmount(1234.5)).toBe('1,234.50 TRY');

    await setAppLanguage('tr');
  });
});
