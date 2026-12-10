import type React from 'react';
import type { OperationItem, OperationKind } from '@/shared/constants/operations';

export interface OperationsMenuProps {
  items: OperationItem[];
  onSelect?: (kind: OperationKind) => void;
  listHeader?: React.ReactElement | null;
}
