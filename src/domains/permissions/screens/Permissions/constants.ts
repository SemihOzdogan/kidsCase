import type { TabId } from './types';

export const PERMISSION_SEGMENT_TABS: ReadonlyArray<{
  id: TabId;
  labelKey: string;
}> = [
  { id: 'ACCOUNT_PERMISSIONS', labelKey: 'permissions.wallet' },
  { id: 'CARD_PERMISSIONS', labelKey: 'permissions.physicalCard' },
  { id: 'VIRTUAL_CARD', labelKey: 'permissions.virtualCard' },
];
