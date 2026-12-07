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
