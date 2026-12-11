import permissionsSeed from '@/shared/mock-data/permissions.json';
import type {
  PermissionsData,
  RawChildPermissions,
  RawParentPermissions,
} from '@/shared/services/types';
import { formatMoneyInput } from '@/shared/utils/money';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import { sessionAsyncStorage } from '@/auth/sessionAsyncStorage';
import type {
  PermissionUpdatePayload,
  PermissionsStore,
} from './types';

/** Logical key — physically prefixed with the logged-in tenant via sessionAsyncStorage. */
const STORAGE_KEY = 'permissions.db.v12';
const SCHEMA_VERSION = 12;

type PermissionNode = {
  id: string;
  isEnabled: boolean;
  limitLabel?: string;
  limitValue?: string;
  dependsOn?: string;
  requiresConfirmationOnEnable?: boolean;
  confirmationWarning?: string;
  requiresConfirmationOnDisable?: boolean;
  confirmationWarningOnDisable?: string;
};

type TabNode = {
  tabId: string;
  masterToggle?: { id: string; isEnabled: boolean };
  spendingLimit?: {
    id: string;
    limitLabel?: string;
    limitValue?: string;
  };
  permissions: PermissionNode[];
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function hasLimitValue(value: unknown): boolean {
  return value != null && typeof value === 'object' && 'limitValue' in value;
}

function isCurrentSchema(value: unknown): value is PermissionsData {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const doc = value as PermissionsData;
  if (typeof doc.defaultMonthlyLimit !== 'string') {
    return false;
  }
  if (!doc.permissionsByParent?.['PRN-90812']) {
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
      permission.id === 'perm_send_money' && hasLimitValue(permission),
  );
  const physical = child.tabs?.find(tab => tab.tabId === 'CARD_PERMISSIONS') as
    | TabNode
    | undefined;
  const virtual = child.tabs?.find(tab => tab.tabId === 'VIRTUAL_CARD') as
    | TabNode
    | undefined;
  const hasPhysicalSpendLimit = hasLimitValue(physical?.spendingLimit);
  const hasVirtualSpendLimit = hasLimitValue(virtual?.spendingLimit);
  const segmentOk = Array.isArray(doc.segmentTabs) && doc.segmentTabs.length > 0;
  const international = physical?.permissions?.find(
    permission => permission.id === 'perm_international',
  );
  const hasEnableConfirmation =
    international?.requiresConfirmationOnEnable === true &&
    typeof international.confirmationWarning === 'string' &&
    international.confirmationWarning.length > 0;
  const hasDependsOn =
    international?.dependsOn === 'perm_card_active' ||
    Boolean(
      physical?.permissions?.some(
        permission => permission.dependsOn === 'perm_card_active',
      ),
    );
  return (
    hasWalletLimits &&
    hasPhysicalSpendLimit &&
    hasVirtualSpendLimit &&
    segmentOk &&
    hasEnableConfirmation &&
    hasDependsOn
  );
}

function syncMetadataFromSeed(data: PermissionsData): PermissionsData {
  const next = clone(data);

  const syncSubject = <T extends { tabs: TabNode[] }>(
    live: T | undefined,
    seed: T | undefined,
  ) => {
    if (!live || !seed) {
      return;
    }
    const seedTabsById = new Map(seed.tabs.map(tab => [tab.tabId, tab]));
    const seedById = new Map<string, PermissionNode>();
    seed.tabs.forEach(tab => {
      tab.permissions.forEach(permission => {
        seedById.set(permission.id, permission);
      });
    });
    live.tabs.forEach(tab => {
      const seedTab = seedTabsById.get(tab.tabId);
      if (seedTab?.masterToggle) {
        tab.masterToggle = {
          id: seedTab.masterToggle.id,
          isEnabled:
            tab.masterToggle?.id === seedTab.masterToggle.id
              ? Boolean(tab.masterToggle.isEnabled)
              : seedTab.masterToggle.isEnabled,
        };
      } else {
        delete tab.masterToggle;
      }

      tab.permissions.forEach(permission => {
        const fromSeed = seedById.get(permission.id);
        if (!fromSeed) {
          return;
        }
        if (fromSeed.dependsOn) {
          permission.dependsOn = fromSeed.dependsOn;
        } else {
          delete permission.dependsOn;
        }
        if (fromSeed.requiresConfirmationOnEnable) {
          permission.requiresConfirmationOnEnable = true;
          permission.confirmationWarning = fromSeed.confirmationWarning;
        } else {
          delete permission.requiresConfirmationOnEnable;
          delete permission.confirmationWarning;
        }
        if (fromSeed.requiresConfirmationOnDisable) {
          permission.requiresConfirmationOnDisable = true;
          permission.confirmationWarningOnDisable =
            fromSeed.confirmationWarningOnDisable;
        } else {
          delete permission.requiresConfirmationOnDisable;
          delete permission.confirmationWarningOnDisable;
        }
      });
    });
  };

  Object.entries(permissionsSeed.permissionsByChild).forEach(([id, seed]) => {
    syncSubject(
      next.permissionsByChild[
        id as keyof PermissionsData['permissionsByChild']
      ] as unknown as { tabs: TabNode[] } | undefined,
      seed as unknown as { tabs: TabNode[] },
    );
  });
  Object.entries(permissionsSeed.permissionsByParent).forEach(([id, seed]) => {
    syncSubject(
      next.permissionsByParent[
        id as keyof PermissionsData['permissionsByParent']
      ] as unknown as { tabs: TabNode[] } | undefined,
      seed as unknown as { tabs: TabNode[] },
    );
  });

  return next;
}

function applyPermissionPayload(
  tabs: TabNode[],
  payload: PermissionUpdatePayload,
  defaultLimit: string,
) {
  const byId = new Map(payload.permissions.map(item => [item.id, item]));
  const masterById = new Map(
    (payload.masterToggles ?? []).map(item => [item.id, item]),
  );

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
      if (hasLimitValue(permission)) {
        permission.limitValue = formatMoneyInput(
          patch.limitValue?.trim() ? patch.limitValue : defaultLimit,
        );
      }
    });
  });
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
      const created: RawChildPermissions = {
        ...clone(seedTemplate),
        childId,
        lastUpdatedAt: new Date().toISOString(),
      };

      set(state => {
        (
          state.data.permissionsByChild as Record<string, RawChildPermissions>
        )[childId] = created;
      });

      return clone(created);
    },

    getParentPermissions: parentId => {
      const existing = get().data.permissionsByParent[
        parentId as keyof PermissionsData['permissionsByParent']
      ];
      if (existing) {
        return clone(existing);
      }

      const seedTemplate = permissionsSeed.permissionsByParent['PRN-90812'];
      const created: RawParentPermissions = {
        ...clone(seedTemplate),
        parentId,
        lastUpdatedAt: new Date().toISOString(),
      };

      set(state => {
        (
          state.data.permissionsByParent as Record<string, RawParentPermissions>
        )[parentId] = created;
      });

      return clone(created);
    },

    updateChildPermissions: (childId, payload: PermissionUpdatePayload) => {
      get().getChildPermissions(childId);

      const defaultLimit = get().getDefaultMonthlyLimit();

      set(state => {
        const bag = state.data.permissionsByChild as Record<
          string,
          RawChildPermissions
        >;
        const child = bag[childId];
        if (!child) {
          return;
        }
        applyPermissionPayload(
          child.tabs as unknown as TabNode[],
          payload,
          defaultLimit,
        );
        child.lastUpdatedAt = new Date().toISOString();
      });

      return clone(
        (
          get().data.permissionsByChild as Record<string, RawChildPermissions>
        )[childId],
      );
    },

    updateParentPermissions: (parentId, payload: PermissionUpdatePayload) => {
      get().getParentPermissions(parentId);

      const defaultLimit = get().getDefaultMonthlyLimit();

      set(state => {
        const bag = state.data.permissionsByParent as Record<
          string,
          RawParentPermissions
        >;
        const parent = bag[parentId];
        if (!parent) {
          return;
        }
        applyPermissionPayload(
          parent.tabs as unknown as TabNode[],
          payload,
          defaultLimit,
        );
        parent.lastUpdatedAt = new Date().toISOString();
      });

      return clone(
        (
          get().data.permissionsByParent as Record<string, RawParentPermissions>
        )[parentId],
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
    storage: sessionAsyncStorage,
    version: SCHEMA_VERSION,
    partialize: state => ({ data: state.data }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<PermissionsStore> | undefined;
      if (incoming?.data && isCurrentSchema(incoming.data)) {
        return {
          ...current,
          data: syncMetadataFromSeed(incoming.data),
        };
      }
      return current;
    },
  },
);
