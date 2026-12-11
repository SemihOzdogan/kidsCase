import type { BrandEnv } from '@/brands/types';

/** Non-secret defaults. Override via CI env when shipping release. */
export const kliqEnv: BrandEnv = {
  apiBaseUrl: 'https://api.kliq.example/v1',
  analyticsKey: '',
  crashReportingDsn: '',
};
