export type OperationKind =
  | 'western'
  | 'fast'
  | 'family'
  | 'qr'
  | 'plus'
  | 'send'
  | 'request'
  | 'payment'
  | 'faq';

export type OperationItem = {
  label: string;
  kind: OperationKind;
  isNew?: boolean;
};

export const OPERATION_ITEMS: OperationItem[] = [
  { label: 'Western Union', kind: 'western', isNew: true },
  { label: 'FAST İşlemleri', kind: 'fast', isNew: true },
  { label: 'Kliq Ailem', kind: 'family', isNew: true },
  { label: 'QR İşlemleri', kind: 'qr' },
  { label: 'Para Yükle', kind: 'plus' },
  { label: 'Para Gönder', kind: 'send' },
  { label: 'Para İste', kind: 'request' },
  { label: 'Ödeme Yap', kind: 'payment' },
  { label: 'Sıkça Sorulan Sorular', kind: 'faq' },
];
