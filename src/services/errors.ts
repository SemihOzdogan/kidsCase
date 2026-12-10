import axios from 'axios';

export type AppErrorCode =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'SERVER'
  | 'UNKNOWN';

interface AppErrorOptions {
  status?: number;
  details?: unknown;
  cause?: unknown;
}

/** Normalized application error for API/service failures. */
export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status?: number;
  readonly details?: unknown;

  constructor(
    message: string,
    code: AppErrorCode = 'UNKNOWN',
    options: AppErrorOptions = {},
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = options.status;
    this.details = options.details;
    if (options.cause !== undefined) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (this as any).cause = options.cause;
    }
  }

  /** User-facing Turkish copy for UI surfaces. */
  get userMessage(): string {
    switch (this.code) {
      case 'NETWORK':
        return 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.';
      case 'TIMEOUT':
        return 'İstek zaman aşımına uğradı. Lütfen tekrar dene.';
      case 'NOT_FOUND':
        return 'İstenen veri bulunamadı.';
      case 'UNAUTHORIZED':
        return 'Oturumun geçersiz. Lütfen tekrar giriş yap.';
      case 'FORBIDDEN':
        return 'Bu işlemi yapmak için yetkin yok.';
      case 'SERVER':
        return 'Sunucuda bir sorun oluştu. Biraz sonra tekrar dene.';
      default:
        return this.message || 'Beklenmeyen bir hata oluştu.';
    }
  }
}

function codeFromStatus(status?: number): AppErrorCode {
  if (status == null) {
    return 'UNKNOWN';
  }
  if (status === 401) {
    return 'UNAUTHORIZED';
  }
  if (status === 403) {
    return 'FORBIDDEN';
  }
  if (status === 404) {
    return 'NOT_FOUND';
  }
  if (status >= 500) {
    return 'SERVER';
  }
  return 'UNKNOWN';
}

function messageFromPayload(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
    if (typeof record.error === 'string' && record.error.trim()) {
      return record.error;
    }
  }
  return fallback;
}

/** Maps any thrown value (Axios, Error, unknown) into AppError. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return new AppError('İstek zaman aşımına uğradı.', 'TIMEOUT', {
        cause: error,
      });
    }

    if (!error.response) {
      return new AppError('Ağ bağlantısı kurulamadı.', 'NETWORK', {
        cause: error,
      });
    }

    const status = error.response.status;
    const code = codeFromStatus(status);
    const message = messageFromPayload(
      error.response.data,
      error.message || 'İstek başarısız oldu.',
    );

    return new AppError(message, code, {
      status,
      details: error.response.data,
      cause: error,
    });
  }

  if (error instanceof Error) {
    return new AppError(error.message || 'Beklenmeyen bir hata oluştu.', 'UNKNOWN', {
      cause: error,
    });
  }

  return new AppError('Beklenmeyen bir hata oluştu.', 'UNKNOWN', {
    details: error,
  });
}
