import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  MasterToggle,
  PermissionItem,
  TabId,
} from '../screens/Permissions/types';
import {
  getPermissionsByChildId,
  getPermissionsByParentId,
  getPermissionsData,
  updateChildPermissions,
  updateParentPermissions,
} from '../services';
import type { SubjectPermissions } from '../services';
import { mapsFromSource } from '../utils/mapsFromSource';
import {
  DEFAULT_MONTHLY_LIMIT,
  formatMoneyInput,
} from '../utils/money';
import { useServiceQuery } from './useServiceQuery';

export type PermissionsSubject =
  | { type: 'child'; id: string }
  | { type: 'parent'; id: string };

function subjectKey(subject: PermissionsSubject): string {
  return `${subject.type}:${subject.id}`;
}

function sourceMatchesSubject(
  source: SubjectPermissions,
  subject: PermissionsSubject,
): boolean {
  if (subject.type === 'child' && 'childId' in source) {
    return source.childId === subject.id;
  }
  if (subject.type === 'parent' && 'parentId' in source) {
    return source.parentId === subject.id;
  }
  return false;
}

export function usePermissionsEditor(subject: PermissionsSubject) {
  const { t, i18n } = useTranslation();
  const key = subjectKey(subject);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [source, permissionsData] = await Promise.all([
      subject.type === 'child'
        ? getPermissionsByChildId(subject.id)
        : getPermissionsByParentId(subject.id),
      getPermissionsData(),
    ]);
    return {
      source,
      tabLabels: permissionsData.segmentTabs,
      defaultMonthlyLimit: formatMoneyInput(
        permissionsData.defaultMonthlyLimit ?? DEFAULT_MONTHLY_LIMIT,
      ),
      toast: source?.notifications?.saveSuccessToast ?? {
        title: t('content.permission.toast.title'),
        message: t('content.permission.toast.message'),
      },
    };
  }, [key, i18n.language, t]);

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
  }, [key]);

  // Before paint — avoids a blank/loading flash after data resolves.
  useLayoutEffect(() => {
    if (!data?.source || dirty) {
      return;
    }
    if (!sourceMatchesSubject(data.source, subject)) {
      return;
    }
    const incomingAt = data.source.lastUpdatedAt;
    const hydrateKey = `${key}:${incomingAt}`;
    if (hydratedKey === hydrateKey) {
      return;
    }
    if (hydratedKey?.startsWith(`${key}:`)) {
      const hydratedAt = hydratedKey.slice(key.length + 1);
      if (hydratedAt > incomingAt) {
        return;
      }
    }
    const maps = mapsFromSource(data.source, defaultMonthlyLimit);
    setEnabledMap(maps.enabled);
    setCommittedEnabled(maps.enabled);
    setLimits(maps.limits);
    setHydratedKey(hydrateKey);
  }, [key, subject, data?.source, defaultMonthlyLimit, dirty, hydratedKey]);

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
      const items = tab.permissions.map(permission => {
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
      const updated =
        subject.type === 'child'
          ? await updateChildPermissions(subject.id, {
              permissions: permissionsPayload,
              masterToggles,
            })
          : await updateParentPermissions(subject.id, {
              permissions: permissionsPayload,
              masterToggles,
            });
      const maps = mapsFromSource(updated, defaultMonthlyLimit);
      setHydratedKey(`${key}:${updated.lastUpdatedAt}`);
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
    key,
    subject,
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
