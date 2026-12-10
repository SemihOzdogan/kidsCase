import type { AppError } from '@/services/errors';

export interface ErrorStateProps {
  error?: AppError | null;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}
