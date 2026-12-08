import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import type {
  MasterToggle,
  PermissionItem,
  TabId,
} from '../screens/Permissions/types';
import {
  getPermissionsByChildId,
  getPermissionsData,
  updateChildPermissions,
} from '../services';
import { mapsFromSource } from '../utils/mapsFromSource';
import {
  DEFAULT_MONTHLY_LIMIT,
  formatMoneyInput,
} from '../utils/money';
import { useServiceQuery } from './useServiceQuery';

export function usePermissionsEditor(childId: string) {
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [source, permissionsData] = await Promise.all([
      getPermissionsByChildId(childId),
      getPermissionsData(),
    ]);
    return {
      source,
      tabLabels: permissionsData.segmentTabs,
      defaultMonthlyLimit: formatMoneyInput(
        permissionsData.defaultMonthlyLimit ?? DEFAULT_MONTHLY_LIMIT,
      ),
      toast: source?.notifications?.saveSuccessToast ?? {
        title: 'Tebrikler!',
        message: 'Kart ayarları başarıyla güncellendi.',
      },
    };
  }, [childId]);

  const [activeTab, setActiveTab] = useState<TabId>('ACCOUNT_PERMISSIONS');
  const [dirty, setDirty] = useState(false);
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({});
  /** Last saved/hydrated toggles — card badge must not follow draft edits. */
  const [committedEnabled, setCommittedEnabled] = useState<
    Record<string, boolean>
  >({});
  const [limits, setLimits] = useState<Record<string, string>>({});
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  const dismissSnackbar = useCallback(() => {
    setSnackbarVisible(false);
  }, []);

  const defaultMonthlyLimit =
    data?.defaultMonthlyLimit ?? DEFAULT_MONTHLY_LIMIT;

  useEffect(() => {
    setDirty(false);
    setEnabledMap({});
    setCommittedEnabled({});
    setLimits({});
    setHydratedKey(null);
    setSnackbarVisible(false);
    setSaving(false);
    setActiveTab('ACCOUNT_PERMISSIONS');
  }, [childId]);

  // Before paint — avoids a blank/loading flash after data resolves.
  useLayoutEffect(() => {
    if (!data?.source || dirty) {
      return;
    }
    if (data.source.childId !== childId) {
      return;
    }
    const incomingAt = data.source.lastUpdatedAt;
    const key = `${childId}:${incomingAt}`;
    if (hydratedKey === key) {
      return;
    }
    if (hydratedKey?.startsWith(`${childId}:`)) {
      const hydratedAt = hydratedKey.slice(childId.length + 1);
      if (hydratedAt > incomingAt) {
        return;
      }
    }
    const maps = mapsFromSource(data.source, defaultMonthlyLimit);
    setEnabledMap(maps.enabled);
    setCommittedEnabled(maps.enabled);
    setLimits(maps.limits);
    setHydratedKey(key);
  }, [childId, data?.source, defaultMonthlyLimit, dirty, hydratedKey]);

  const tabContent = useMemo(() => {
    if (!data?.source) {
      return null;
    }
    return data.source.tabs.find(tab => tab.tabId === activeTab) ?? null;
  }, [activeTab, data]);

  const hydrated = hydratedKey !== null;

  const toggle = useCallback(
    (id: string, next: boolean) => {
      if (saving) {
        return;
      }

      setEnabledMap(current => ({ ...current, [id]: next }));
      if (next) {
        setLimits(current => ({
          ...current,
          [id]: current[id]?.trim()
            ? formatMoneyInput(current[id])
            : defaultMonthlyLimit,
        }));
      }
      setDirty(true);
    },
    [defaultMonthlyLimit, saving],
  );

  const changeLimit = useCallback((id: string, value: string) => {
    setLimits(current => ({
      ...current,
      [id]: value,
    }));
    setDirty(true);
  }, []);

  const save = useCallback(async () => {
    if (saving || !dirty || !data?.source) {
      return;
    }

    const permissionsPayload = data.source.tabs.flatMap(tab => {
      const items = tab.permissions.map((permission: PermissionItem) => {
        const patch: {
          id: string;
          isEnabled: boolean;
          limitValue?: string;
        } = {
          id: permission.id,
          isEnabled: Boolean(enabledMap[permission.id]),
        };
        if (permission.limitLabel) {
          patch.limitValue =
            limits[permission.id]?.trim() || defaultMonthlyLimit;
        }
        return patch;
      });

      if ('spendingLimit' in tab && tab.spendingLimit) {
        items.push({
          id: tab.spendingLimit.id,
          isEnabled: true,
          limitValue:
            limits[tab.spendingLimit.id]?.trim() || defaultMonthlyLimit,
        });
      }

      return items;
    });

    const masterToggles = data.source.tabs.flatMap(tab => {
      if (!('masterToggle' in tab) || !tab.masterToggle) {
        return [];
      }
      const master = tab.masterToggle as MasterToggle;
      return [
        {
          id: master.id,
          isEnabled: Boolean(enabledMap[master.id]),
        },
      ];
    });

    setSaving(true);
    setSnackbarVisible(false);
    try {
      const updated = await updateChildPermissions(childId, {
        permissions: permissionsPayload,
        masterToggles,
      });
      const maps = mapsFromSource(updated, defaultMonthlyLimit);
      setHydratedKey(`${childId}:${updated.lastUpdatedAt}`);
      setEnabledMap(maps.enabled);
      setCommittedEnabled(maps.enabled);
      setLimits(maps.limits);
      setDirty(false);
      setSnackbarVisible(true);
    } catch (err) {
      console.warn('[Permissions] save failed', err);
      setSnackbarVisible(false);
    } finally {
      setSaving(false);
    }
  }, [
    childId,
    data?.source,
    defaultMonthlyLimit,
    dirty,
    enabledMap,
    limits,
    saving,
  ]);

  return {
    data,
    loading,
    error,
    reload,
    activeTab,
    setActiveTab,
    dirty,
    enabledMap,
    committedEnabled,
    limits,
    saving,
    snackbarVisible,
    dismissSnackbar,
    defaultMonthlyLimit,
    tabContent,
    hydrated,
    toggle,
    changeLimit,
    save,
  };
}
