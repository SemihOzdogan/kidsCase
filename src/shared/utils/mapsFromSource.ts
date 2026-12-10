import type { SubjectPermissions } from '@/shared/services';
import { formatMoneyInput } from './money';

type PermissionLike = {
  id: string;
  isEnabled: boolean;
  limitLabel?: string;
  limitValue?: string;
};

type MasterLike = {
  id: string;
  isEnabled: boolean;
};

export function mapsFromSource(
  source: SubjectPermissions,
  defaultMonthlyLimit: string,
): { enabled: Record<string, boolean>; limits: Record<string, string> } {
  const enabled: Record<string, boolean> = {};
  const limits: Record<string, string> = {};
  const fallback = formatMoneyInput(defaultMonthlyLimit);

  source.tabs.forEach(tab => {
    if ('masterToggle' in tab && tab.masterToggle) {
      const master = tab.masterToggle as MasterLike;
      enabled[master.id] = master.isEnabled;
    }
    if ('spendingLimit' in tab && tab.spendingLimit) {
      limits[tab.spendingLimit.id] = formatMoneyInput(
        tab.spendingLimit.limitValue ?? fallback,
      );
    }
    tab.permissions.forEach((permission: PermissionLike) => {
      enabled[permission.id] = permission.isEnabled;
      if (
        permission.limitLabel != null ||
        Object.prototype.hasOwnProperty.call(permission, 'limitValue')
      ) {
        limits[permission.id] = formatMoneyInput(
          permission.limitValue ?? fallback,
        );
      }
    });
  });

  return { enabled, limits };
}
