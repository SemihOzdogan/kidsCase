import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { PermissionsTabProps, TabId } from '../types';

type LazyTab = ComponentType<PermissionsTabProps>;

export const PERMISSION_TAB_LOADERS: Record<
  TabId,
  LazyExoticComponent<LazyTab>
> = {
  ACCOUNT_PERMISSIONS: lazy(() => import('./WalletTab')),
  CARD_PERMISSIONS: lazy(() => import('./PhysicalCardTab')),
  VIRTUAL_CARD: lazy(() => import('./VirtualCardTab')),
};
