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

export interface OperationItem {
  kind: OperationKind;
  label?: string;
  isNew?: boolean;
}
