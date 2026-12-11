import axios, {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import childDetailMock from '@/shared/mock-data/childDetail.json';
import homeMock from '@/shared/mock-data/home.json';
import onboardingMock from '@/shared/mock-data/onboarding.json';
import operationsMock from '@/shared/mock-data/operations.json';
import parentDetailMock from '@/shared/mock-data/parentDetail.json';
import promoMock from '@/shared/mock-data/promo.json';
import transactionsMetaMock from '@/shared/mock-data/transactionsMeta.json';
import {
  useChildrenStore,
  useNotificationsStore,
  usePermissionsStore,
  useTransactionsStore,
} from '@/shared/store';
import { buildSessionHeaders } from '@/auth/headers';
import { useAuthStore } from '@/auth/store/store';
import { AppError, toAppError } from './errors';

const DELAY_MS = 500;

export function artificialDelay(ms = DELAY_MS): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

type MockPayload = unknown | (() => unknown);

const mockRoutes: Record<string, MockPayload> = {
  '/children': () => useChildrenStore.getState().getChildrenData(),
  '/onboarding': onboardingMock,
  '/notifications': () => useNotificationsStore.getState().getNotificationsData(),
  '/transactions': () => useTransactionsStore.getState().getTransactionsData(),
  '/transactions-meta': transactionsMetaMock,
  '/permissions': () => usePermissionsStore.getState().getPermissionsData(),
  '/promo': promoMock,
  '/operations': operationsMock,
  '/home': homeMock,
  '/child-detail': childDetailMock,
  '/parent-detail': parentDetailMock,
};
function resolvePath(url?: string, baseURL?: string): string {
  const raw = url ?? '';
  if (raw.startsWith('http') || raw.startsWith('mock://')) {
    try {
      return new URL(raw).pathname;
    } catch {
      return raw;
    }
  }
  if (raw.startsWith('/')) {
    return raw;
  }
  const base = (baseURL ?? '').replace(/\/$/, '');
  return `${base}/${raw}`.replace(/^(mock:\/\/[^/]+)/, '') || `/${raw}`;
}

const mockAdapter: AxiosAdapter = async config => {
  await artificialDelay();

  const path = resolvePath(config.url, config.baseURL);
  const route = mockRoutes[path];
  const payload = typeof route === 'function' ? route() : route;

  if (payload === undefined) {
    const requestConfig = config as InternalAxiosRequestConfig;
    throw new AxiosError(
      `Mock route not found: ${path}`,
      AxiosError.ERR_BAD_REQUEST,
      requestConfig,
      undefined,
      {
        data: { message: `Mock route not found: ${path}` },
        status: 404,
        statusText: 'Not Found',
        headers: {},
        config: requestConfig,
      },
    );
  }

  const response: AxiosResponse = {
    data: payload,
    status: 200,
    statusText: 'OK',
    headers: {},
    config: config as InternalAxiosRequestConfig,
  };

  return response;
};

export const apiClient = axios.create({
  baseURL: 'mock://kidsCase',
  adapter: mockAdapter,
  timeout: 10_000,
});

apiClient.interceptors.request.use(config => {
  const rawUrl = config.url ?? '';
  const path = rawUrl.startsWith('http')
    ? (() => {
        try {
          return new URL(rawUrl).pathname;
        } catch {
          return rawUrl;
        }
      })()
    : rawUrl.startsWith('/')
      ? rawUrl
      : `/${rawUrl}`;
  const isAuthRoute = path === '/auth' || path.startsWith('/auth/');

  const session = useAuthStore.getState().getSession();
  if (!isAuthRoute && !session) {
    return Promise.reject(
      new AppError(
        'Authentication required for this request.',
        'UNAUTHORIZED',
      ),
    );
  }

  const sessionHeaders = buildSessionHeaders(session);
  for (const [key, value] of Object.entries(sessionHeaders)) {
    config.headers.set(key, value);
  }

  return config;
});

apiClient.interceptors.response.use(
  response => response,
  error => Promise.reject(toAppError(error)),
);
