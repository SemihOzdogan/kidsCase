import type { ReactNode } from 'react';

export interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  right?: ReactNode;
  overlay?: boolean;
  frostOpacity?: number;
  frostColor?: string;
}
