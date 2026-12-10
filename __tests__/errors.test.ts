import axios, { AxiosError } from 'axios';
import { AppError, toAppError } from '@/shared/services/errors';

describe('toAppError', () => {
  it('returns the same AppError instance', () => {
    const original = new AppError('x', 'NOT_FOUND', { status: 404 });
    expect(toAppError(original)).toBe(original);
  });

  it('maps axios timeout errors', () => {
    const error = new AxiosError('timeout', 'ECONNABORTED');
    const mapped = toAppError(error);
    expect(mapped).toBeInstanceOf(AppError);
    expect(mapped.code).toBe('TIMEOUT');
  });

  it('maps axios network errors without response', () => {
    const error = new AxiosError('Network Error', 'ERR_NETWORK');
    const mapped = toAppError(error);
    expect(mapped.code).toBe('NETWORK');
  });

  it('maps http status codes', () => {
    const error = new AxiosError(
      'Not Found',
      AxiosError.ERR_BAD_REQUEST,
      undefined,
      undefined,
      {
        data: { message: 'Kaynak yok' },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config: {} as never,
      },
    );

    const mapped = toAppError(error);
    expect(mapped.code).toBe('NOT_FOUND');
    expect(mapped.status).toBe(404);
    expect(mapped.message).toBe('Kaynak yok');
    expect(mapped.userMessage).toBe('İstenen veri bulunamadı.');
  });

  it('maps plain Error values', () => {
    const mapped = toAppError(new Error('boom'));
    expect(mapped.code).toBe('UNKNOWN');
    expect(mapped.message).toBe('boom');
  });

  it('is used by axios.isAxiosError checks', () => {
    expect(axios.isAxiosError(new AxiosError('x'))).toBe(true);
  });
});
