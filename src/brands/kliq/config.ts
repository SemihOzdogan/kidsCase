import type { BrandConfig } from '@/brands/types';
import { kliqAssets } from './assets';
import { kliqEnv } from './env';
import { kliqTheme } from './theme';

export const kliqBrand: BrandConfig = {
  id: 'kliq',
  displayName: 'Kliq',
  appDisplayName: 'kidsCase',
  bundleId: 'com.kliq.kidsCase',
  applicationId: 'com.kliq.kidsCase',
  deepLinkScheme: 'kliqkids',
  associatedDomains: ['app.kliq.example'],
  storageKeyPrefix: '@kliq',
  receiptFilePrefix: 'kliq-dekont',
  useMocks: true,
  env: kliqEnv,
  features: {
    promoCarousel: true,
    westernUnion: true,
    fastTransfers: true,
    parentApprovals: true,
  },
  theme: kliqTheme,
  assets: kliqAssets,
};
