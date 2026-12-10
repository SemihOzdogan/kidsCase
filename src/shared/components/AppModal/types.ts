import type React from 'react';
import type { ImageSourcePropType } from 'react-native';

export type AppModalVariant = 'success' | 'error' | 'confirm' | 'none';

export interface AppModalProps {
  visible: boolean;
  title: string;
  message?: string;
  errorCode?: string;
  variant?: AppModalVariant;
  illustration?: ImageSourcePropType;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryVariant?: 'text' | 'outline';
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
  primaryLoading?: boolean;
  secondaryLoading?: boolean;
  onRequestClose?: () => void;
  /** Slightly wider card (less side inset). */
  wide?: boolean;
  children?: React.ReactNode;
}
