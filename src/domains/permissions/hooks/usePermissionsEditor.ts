import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  MasterToggle,
  TabId,
} from '@/domains/permissions/screens/Permissions/types';
import {
  getPermissionsByChildId,
  getPermissionsByParentId,
  getPermissionsData,
  updateChildPermissions,
  updateParentPermissions,
} from '@/shared/services';
import type { SubjectPermissions } from '@/shared/services';
import { mapsFromSource } from '@/shared/utils/mapsFromSource';
import {
  DEFAULT_MONTHLY_LIMIT,
  formatMoneyInput,
} from '@/shared/utils/money';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';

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
  const [toggleConfirm, setToggleConfirm] = useState<{
    id: string;
    warning: string;
    next: boolean;
  } | null>(null);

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
    setToggleConfirm(null);
    setActiveTab('ACCOUNT_PERMISSIONS');
  }, [key]);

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

  const dependencyIndex = useMemo(() => {
    const byParent = new Map<string, string[]>();
    const byId = new Map<
      string,
      {
        id: string;
        dependsOn?: string;
        requiresConfirmationOnEnable?: boolean;
        confirmationWarning?: string;
        requiresConfirmationOnDisable?: boolean;
        confirmationWarningOnDisable?: string;
      }
    >();
    if (!data?.source) {
      return { byParent, byId };
    }
    data.source.tabs.forEach(tab => {
      if ('masterToggle' in tab && tab.masterToggle) {
        byId.set(tab.masterToggle.id, { id: tab.masterToggle.id });
      }
      tab.permissions.forEach(permission => {
        byId.set(permission.id, {
          id: permission.id,
          dependsOn: permission.dependsOn,
          requiresConfirmationOnEnable: permission.requiresConfirmationOnEnable,
          confirmationWarning: permission.confirmationWarning,
          requiresConfirmationOnDisable:
            permission.requiresConfirmationOnDisable,
          confirmationWarningOnDisable: permission.confirmationWarningOnDisable,
        });
        if (permission.dependsOn) {
          const list = byParent.get(permission.dependsOn) ?? [];
          list.push(permission.id);
          byParent.set(permission.dependsOn, list);
        }
      });
    });
    return { byParent, byId };
  }, [data?.source]);

  const collectDependentIds = useCallback(
    (rootId: string) => {
      const result: string[] = [];
      const queue = [rootId];
      const seen = new Set<string>();
      while (queue.length > 0) {
        const current = queue.shift()!;
        const children = dependencyIndex.byParent.get(current) ?? [];
        children.forEach(childId => {
          if (seen.has(childId)) {
            return;
          }
          seen.add(childId);
          result.push(childId);
          queue.push(childId);
        });
      }
      return result;
    },
    [dependencyIndex.byParent],
  );

  const applyToggle = useCallback(
    (id: string, next: boolean) => {
      setEnabledMap(current => {
        const nextMap = { ...current, [id]: next };
        if (!next) {
          collectDependentIds(id).forEach(dependentId => {
            nextMap[dependentId] = false;
          });
        }
        return nextMap;
      });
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
    [collectDependentIds, defaultMonthlyLimit],
  );

  const findPermission = useCallback(
    (id: string) => dependencyIndex.byId.get(id) ?? null,
    [dependencyIndex.byId],
  );

  const toggle = useCallback(
    (id: string, next: boolean) => {
      if (saving) {
        return;
      }

      const permission = findPermission(id);
      if (next) {
        if (
          permission?.dependsOn &&
          enabledMap[permission.dependsOn] === false
        ) {
          return;
        }
        if (permission?.requiresConfirmationOnEnable) {
          setToggleConfirm({
            id,
            next: true,
            warning:
              permission.confirmationWarning?.trim() ||
              t('content.permission.enableWarning.default'),
          });
          return;
        }
      } else if (permission?.requiresConfirmationOnDisable) {
        setToggleConfirm({
          id,
          next: false,
          warning:
            permission.confirmationWarningOnDisable?.trim() ||
            t('content.permission.disableWarning.default'),
        });
        return;
      }

      applyToggle(id, next);
    },
    [applyToggle, enabledMap, findPermission, saving, t],
  );

  const confirmToggle = useCallback(() => {
    if (!toggleConfirm || saving) {
      return;
    }
    applyToggle(toggleConfirm.id, toggleConfirm.next);
    setToggleConfirm(null);
  }, [applyToggle, toggleConfirm, saving]);

  const cancelToggle = useCallback(() => {
    setToggleConfirm(null);
  }, []);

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
        const parentEnabled = permission.dependsOn
          ? Boolean(enabledMap[permission.dependsOn])
          : true;
        const patch: {
          id: string;
          isEnabled: boolean;
          limitValue?: string;
        } = {
          id: permission.id,
          isEnabled: Boolean(enabledMap[permission.id] && parentEnabled),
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
    toggleConfirm,
    confirmToggle,
    cancelToggle,
  };
}
