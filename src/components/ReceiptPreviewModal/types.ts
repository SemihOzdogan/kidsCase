import type { NormalizedTransaction } from '@/services/types';

export interface PdfState {
  filePath: string;
  fileName: string;
}

export interface ReceiptPreviewModalProps {
  visible: boolean;
  item: NormalizedTransaction | null;
  onClose: () => void;
  onShared?: () => void;
}
