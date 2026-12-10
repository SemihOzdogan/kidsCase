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
  /** Optional pre-resolved label; UI falls back to content.operation.* */
  label?: string;
  isNew?: boolean;
}
