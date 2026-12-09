import type { TabId } from './types';

export const PERMISSION_SEGMENT_TABS: ReadonlyArray<{
  id: TabId;
  label: string;
}> = [
  { id: 'ACCOUNT_PERMISSIONS', label: 'Cüzdan' },
  { id: 'CARD_PERMISSIONS', label: 'Fiziksel Kart' },
  { id: 'VIRTUAL_CARD', label: 'Sanal Kart' },
];
