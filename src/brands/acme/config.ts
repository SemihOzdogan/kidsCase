import type { BrandConfig } from '@/brands/types';
import { acmeAssets } from './assets';
import { acmeEnv } from './env';
import { acmeTheme } from './theme';

export const acmeBrand: BrandConfig = {
  id: 'acme',
  displayName: 'Acme',
  appDisplayName: 'Acme Kids',
  bundleId: 'com.acme.kidsCase',
  applicationId: 'com.acme.kidsCase',
  deepLinkScheme: 'acmekids',
  associatedDomains: ['app.acme.example'],
  storageKeyPrefix: '@acme',
  receiptFilePrefix: 'acme-receipt',
  useMocks: true,
  env: acmeEnv,
  features: {
    promoCarousel: true,
    westernUnion: false,
    fastTransfers: true,
    parentApprovals: true,
  },
  theme: acmeTheme,
  assets: acmeAssets,
};
