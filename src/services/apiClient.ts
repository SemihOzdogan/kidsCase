import axios, {
  AxiosError,
  type AxiosAdapter,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import childDetailMock from '../mock-data/childDetail.json';
import homeMock from '../mock-data/home.json';
import notificationsMock from '../mock-data/notifications.json';
import onboardingMock from '../mock-data/onboarding.json';
import operationsMock from '../mock-data/operations.json';
import permissionsMock from '../mock-data/permissions.json';
import promoMock from '../mock-data/promo.json';
import transactionsMetaMock from '../mock-data/transactionsMeta.json';
import transactionsMock from '../mock-data/transactions.json';
import { getChildrenState } from './childrenStore';
import { toAppError } from './errors';

const MIN_DELAY_MS = 400;
const MAX_DELAY_MS = 800;

/** Artificial network latency between 400ms and 800ms (inclusive). */
export function artificialDelay(
  minMs = MIN_DELAY_MS,
  maxMs = MAX_DELAY_MS,
): Promise<void> {
  const span = Math.max(0, maxMs - minMs);
  const ms = minMs + Math.floor(Math.random() * (span + 1));
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

type MockPayload = unknown | (() => unknown);

const mockRoutes: Record<string, MockPayload> = {
  '/children': () => getChildrenState(),
  '/onboarding': onboardingMock,
  '/notifications': notificationsMock,
  '/transactions': transactionsMock,
  '/transactions-meta': transactionsMetaMock,
  '/permissions': permissionsMock,
  '/promo': promoMock,
  '/operations': operationsMock,
  '/home': homeMock,
  '/child-detail': childDetailMock,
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

/** Axios client backed by local mock-data JSON files. */
export const apiClient = axios.create({
  baseURL: 'mock://kidsCase',
  adapter: mockAdapter,
  timeout: 10_000,
});

apiClient.interceptors.response.use(
  response => response,
  error => Promise.reject(toAppError(error)),
);
