import type { TFunction } from 'i18next';
import i18n from '@/shared/i18n';
import type { ActionKey, CategoryCode, FilterTypeCode, QuickActionCode } from './codes';

type Translate = TFunction | typeof i18n.t;

export function contentKey(...parts: string[]) {
  return `content.${parts.join('.')}`;
}

export function resolveQuickActionLabel(
  code: QuickActionCode | string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('quickAction', code));
}

export function resolveOperationLabel(
  kind: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('operation', kind));
}

export function resolveFilterLabel(
  code: FilterTypeCode | string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('filter', code));
}

export function resolveCategoryLabel(
  code: CategoryCode | string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('category', code));
}

export function resolveActionLabel(
  key: ActionKey | string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('action', key));
}

export function resolvePromoCopy(
  id: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return {
    eyebrow: t(contentKey('promo', id, 'eyebrow')),
    title: t(contentKey('promo', id, 'title')),
    description: t(contentKey('promo', id, 'description')),
  };
}

export function resolveOnboardingCopy(t: Translate = i18n.t.bind(i18n)) {
  return {
    tabs: [
      {
        id: 'family' as const,
        title: t(contentKey('onboarding', 'family', 'title')),
        description: t(contentKey('onboarding', 'family', 'description')),
        illustrationKey: 'journey',
      },
      {
        id: 'shield' as const,
        title: t(contentKey('onboarding', 'shield', 'title')),
        description: t(contentKey('onboarding', 'shield', 'description')),
        illustrationKey: 'control',
      },
    ],
    emptyState: {
      title: t(contentKey('onboarding', 'empty', 'title')),
      description: t(contentKey('onboarding', 'empty', 'description')),
    },
    ctaText: t(contentKey('onboarding', 'cta')),
  };
}

export function resolveTxRowLabel(
  key: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('txRow', key));
}

export function resolvePermissionTitle(
  id: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('permission', 'item', id));
}

export function resolvePermissionLimitLabel(
  id: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('permission', 'limit', id));
}

export function resolvePermissionTabTitle(
  tabId: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('permission', 'tab', tabId));
}

export function resolvePermissionLimitSectionTitle(
  tabId: string,
  t: Translate = i18n.t.bind(i18n),
) {
  return t(contentKey('permission', 'limitSection', tabId));
}

export function resolvePermissionNotifications(
  audience: 'child' | 'parent' | string = 'child',
  t: Translate = i18n.t.bind(i18n),
) {
  const key = audience === 'parent' ? 'parent' : 'child';
  return {
    saveSuccessToast: {
      type: 'SUCCESS' as const,
      title: t(contentKey('permission', 'toast', 'title')),
      message: t(contentKey('permission', 'toast', 'message')),
    },
    saveConfirmationModal: {
      title: t(contentKey('permission', 'confirm', 'title')),
      description: t(contentKey('permission', 'confirm', key, 'description')),
      confirmButtonText: t(contentKey('permission', 'confirm', 'confirm')),
      cancelButtonText: t(contentKey('permission', 'confirm', 'cancel')),
    },
  };
}

type RawPermissionNode = {
  id: string;
  isEnabled: boolean;
  limitValue?: string;
  title?: string;
  limitLabel?: string;
  dependsOn?: string;
  description?: string;
  requiresConfirmationOnEnable?: boolean;
  confirmationWarning?: string;
  requiresConfirmationOnDisable?: boolean;
  confirmationWarningOnDisable?: string;
};

function resolveWarningText(
  permission: RawPermissionNode,
  kind: 'enable' | 'disable',
  t: Translate,
) {
  const fromJson =
    kind === 'enable'
      ? permission.confirmationWarning?.trim()
      : permission.confirmationWarningOnDisable?.trim();
  if (fromJson) {
    return fromJson;
  }
  const key = contentKey(
    'permission',
    kind === 'enable' ? 'enableWarning' : 'disableWarning',
    permission.id,
  );
  const localized = t(key);
  if (localized && localized !== key) {
    return localized;
  }
  return t(
    contentKey(
      'permission',
      kind === 'enable' ? 'enableWarning' : 'disableWarning',
      'default',
    ),
  );
}

function resolvePermissionConfirmation(
  permission: RawPermissionNode,
  t: Translate,
) {
  const result: {
    requiresConfirmationOnEnable?: true;
    confirmationWarning?: string;
    requiresConfirmationOnDisable?: true;
    confirmationWarningOnDisable?: string;
  } = {};

  if (permission.requiresConfirmationOnEnable) {
    result.requiresConfirmationOnEnable = true;
    result.confirmationWarning = resolveWarningText(permission, 'enable', t);
  }
  if (permission.requiresConfirmationOnDisable) {
    result.requiresConfirmationOnDisable = true;
    result.confirmationWarningOnDisable = resolveWarningText(
      permission,
      'disable',
      t,
    );
  }

  return Object.keys(result).length > 0 ? result : null;
}

type RawPermissionsTab = {
  tabId: string;
  tabTitle?: string;
  limitSectionTitle?: string;
  masterToggle?: { id: string; isEnabled: boolean; title?: string };
  cardSummary?: Record<string, unknown>;
  spendingLimit?: { id: string; limitValue?: string; limitLabel?: string };
  permissions: RawPermissionNode[];
};

type RawPermissionsSubject = {
  tabs: RawPermissionsTab[];
  notifications?: {
    saveSuccessToast?: { type?: string; title?: string; message?: string };
    saveConfirmationModal?: {
      audience?: string;
      title?: string;
      description?: string;
      confirmButtonText?: string;
      cancelButtonText?: string;
    };
  };
  [key: string]: unknown;
};

export function localizePermissionsSubject<T extends RawPermissionsSubject>(
  subject: T,
  t: Translate = i18n.t.bind(i18n),
): T {
  const audience =
    subject.notifications?.saveConfirmationModal?.audience ??
    ('childId' in subject ? 'child' : 'parent');
  const localizedNotifications = resolvePermissionNotifications(
    String(audience),
    t,
  );

  return {
    ...subject,
    tabs: subject.tabs.map(tab => {
      const hasCardSection =
        tab.tabId === 'CARD_PERMISSIONS' || tab.tabId === 'VIRTUAL_CARD';
      return {
        ...tab,
        tabTitle: resolvePermissionTabTitle(tab.tabId, t),
        ...(hasCardSection
          ? {
              limitSectionTitle: resolvePermissionLimitSectionTitle(
                tab.tabId,
                t,
              ),
            }
          : null),
        ...(tab.masterToggle
          ? {
              masterToggle: {
                ...tab.masterToggle,
                title: resolvePermissionTitle(tab.masterToggle.id, t),
              },
            }
          : null),
        ...(tab.spendingLimit
          ? {
              spendingLimit: {
                ...tab.spendingLimit,
                limitLabel: resolvePermissionLimitLabel(
                  tab.spendingLimit.id,
                  t,
                ),
              },
            }
          : null),
        permissions: tab.permissions.map(permission => {
          const hasLimit = Object.prototype.hasOwnProperty.call(
            permission,
            'limitValue',
          );
          return {
            ...permission,
            title: resolvePermissionTitle(permission.id, t),
            ...(hasLimit
              ? {
                  limitLabel: resolvePermissionLimitLabel(permission.id, t),
                }
              : null),
            ...resolvePermissionConfirmation(permission, t),
          };
        }),
      };
    }),
    notifications: localizedNotifications,
  };
}
