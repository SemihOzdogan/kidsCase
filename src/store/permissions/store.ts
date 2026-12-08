import permissionsSeed from '../../mock-data/permissions.json';
import type { ChildPermissions, PermissionsData } from '../../services/types';
import { formatMoneyInput } from '../../utils/money';
import { createPersistedAppStore } from '../_infra/createAppStore';
import type {
  PermissionUpdatePayload,
  PermissionsStore,
} from './types';

const STORAGE_KEY = '@kidsCase/permissions.db.v5';
/** v5: virtual card tab matches Figma (card summary + spending limit). */
const SCHEMA_VERSION = 5;

type PermissionNode = {
  id: string;
  isEnabled: boolean;
  limitLabel?: string;
  limitValue?: string;
};

type TabNode = {
  tabId: string;
  masterToggle?: { id: string; isEnabled: boolean };
  spendingLimit?: {
    id: string;
    limitLabel: string;
    limitValue?: string;
  };
  permissions: PermissionNode[];
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isCurrentSchema(value: unknown): value is PermissionsData {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const doc = value as PermissionsData;
  if (typeof doc.defaultMonthlyLimit !== 'string') {
    return false;
  }
  const child = doc.permissionsByChild?.chd_101;
  const wallet = child?.tabs?.find(tab => tab.tabId === 'ACCOUNT_PERMISSIONS');
  if (!wallet) {
    return false;
  }
  const permissions = wallet.permissions as PermissionNode[];
  const hasWalletLimits = permissions.some(
    permission =>
      permission.id === 'perm_send_money' && Boolean(permission.limitLabel),
  );
  const physical = child.tabs?.find(tab => tab.tabId === 'CARD_PERMISSIONS') as
    | TabNode
    | undefined;
  const virtual = child.tabs?.find(tab => tab.tabId === 'VIRTUAL_CARD') as
    | TabNode
    | undefined;
  const hasPhysicalSpendLimit = Boolean(physical?.spendingLimit?.limitLabel);
  const hasVirtualSpendLimit = Boolean(virtual?.spendingLimit?.limitLabel);
  return hasWalletLimits && hasPhysicalSpendLimit && hasVirtualSpendLimit;
}

export const usePermissionsStore = createPersistedAppStore<
  PermissionsStore,
  Pick<PermissionsStore, 'data'>
>(
  'permissions',
  (set, get) => ({
    data: clone(permissionsSeed),

    getPermissionsData: () => clone(get().data),

    getDefaultMonthlyLimit: () =>
      formatMoneyInput(get().data.defaultMonthlyLimit ?? '1.000.000,00 TL'),

    getChildPermissions: childId => {
      const existing = get().data.permissionsByChild[
        childId as keyof PermissionsData['permissionsByChild']
      ];
      if (existing) {
        return clone(existing);
      }

      const seedTemplate = permissionsSeed.permissionsByChild.chd_101;
      const created: ChildPermissions = {
        ...clone(seedTemplate),
        childId,
        lastUpdatedAt: new Date().toISOString(),
      };

      set(state => {
        (
          state.data.permissionsByChild as Record<string, ChildPermissions>
        )[childId] = created;
      });

      return clone(created);
    },

    updateChildPermissions: (childId, payload: PermissionUpdatePayload) => {
      // Ensure child exists first (may mutate via getChildPermissions).
      get().getChildPermissions(childId);

      const defaultLimit = get().getDefaultMonthlyLimit();
      const byId = new Map(payload.permissions.map(item => [item.id, item]));
      const masterById = new Map(
        (payload.masterToggles ?? []).map(item => [item.id, item]),
      );

      set(state => {
        const bag = state.data.permissionsByChild as Record<
          string,
          ChildPermissions
        >;
        const child = bag[childId];
        if (!child) {
          return;
        }
        const tabs = child.tabs as unknown as TabNode[];

        tabs.forEach(tab => {
          if (tab.masterToggle) {
            const patch = masterById.get(tab.masterToggle.id);
            if (patch) {
              tab.masterToggle.isEnabled = patch.isEnabled;
            }
          }

          if (tab.spendingLimit) {
            const spendPatch = byId.get(tab.spendingLimit.id);
            if (spendPatch) {
              tab.spendingLimit.limitValue = formatMoneyInput(
                spendPatch.limitValue?.trim()
                  ? spendPatch.limitValue
                  : defaultLimit,
              );
            }
          }

          tab.permissions.forEach(permission => {
            const patch = byId.get(permission.id);
            if (!patch) {
              return;
            }
            permission.isEnabled = patch.isEnabled;
            if (permission.limitLabel) {
              permission.limitValue = formatMoneyInput(
                patch.limitValue?.trim() ? patch.limitValue : defaultLimit,
              );
            }
          });
        });

        child.lastUpdatedAt = new Date().toISOString();
      });

      return clone(
        (
          get().data.permissionsByChild as Record<string, ChildPermissions>
        )[childId],
      );
    },

    resetPermissionsState: async () => {
      set(state => {
        state.data = clone(permissionsSeed);
      });
      await usePermissionsStore.persist.clearStorage();
    },
  }),
  {
    name: STORAGE_KEY,
    version: SCHEMA_VERSION,
    partialize: state => ({ data: state.data }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<PermissionsStore> | undefined;
      if (incoming?.data && isCurrentSchema(incoming.data)) {
        return { ...current, data: incoming.data };
      }
      return current;
    },
  },
);
