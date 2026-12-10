import type { AppError } from '@/shared/services/errors';

export interface ErrorStateProps {
  error?: AppError | null;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}
