import type { ComponentType } from 'react';
import type { PermissionsTabProps, TabId } from '@/domains/permissions/screens/Permissions/types';
import PhysicalCardTab from './PhysicalCardTab';
import VirtualCardTab from './VirtualCardTab';
import WalletTab from './WalletTab';

export const PERMISSION_TAB_LOADERS: Record<
  TabId,
  ComponentType<PermissionsTabProps>
> = {
  ACCOUNT_PERMISSIONS: WalletTab,
  CARD_PERMISSIONS: PhysicalCardTab,
  VIRTUAL_CARD: VirtualCardTab,
};
