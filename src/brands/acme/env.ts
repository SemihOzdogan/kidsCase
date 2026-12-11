import type { BrandEnv } from '@/brands/types';

/** Non-secret defaults. Override via CI env when shipping release. */
export const acmeEnv: BrandEnv = {
  apiBaseUrl: 'https://api.acme.example/v1',
  analyticsKey: '',
  crashReportingDsn: '',
};
