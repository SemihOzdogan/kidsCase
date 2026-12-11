import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PanResponder, Pressable, StatusBar, StyleSheet, View } from 'react-native';
import type { NavigationAction } from '@react-navigation/native';
import { usePreventRemove } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppModal } from '@/shared/components/AppModal';
import { Text } from '@/shared/components/AppText';
import { ErrorState } from '@/shared/components/ErrorState';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '@/shared/components/ScreenHeader';
import { Snackbar } from '@/shared/components/Snackbar';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { artificialDelay } from '@/shared/services/apiClient';
import {
  PermissionsSkeleton,
  PermissionsTabSkeleton,
} from './components/PermissionsSkeleton';
import { PERMISSION_SEGMENT_TABS } from './constants';
import { createStyles } from './styles';
import { PERMISSION_TAB_LOADERS } from './tabs/registry';
import { usePermissionsEditor } from '@/domains/permissions/hooks/usePermissionsEditor';
import type { TabId } from './types';
import type { PermissionsScreenProps } from './types';

const EDGE_SWIPE_WIDTH = 28;
const EDGE_SWIPE_DISTANCE = 56;

function subjectFromParams(
  params: PermissionsScreenProps['route']['params'],
): { type: 'child'; id: string } | { type: 'parent'; id: string } {
  if ('parentId' in params && params.parentId) {
    return { type: 'parent', id: params.parentId };
  }
  if ('childId' in params && params.childId) {
    return { type: 'child', id: params.childId };
  }
  throw new Error('Permissions requires childId or parentId');
}

export function Permissions({ navigation, route }: PermissionsScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const subject = useMemo(
    () => subjectFromParams(route.params),
    [route.params],
  );
  const editor = usePermissionsEditor(subject);
  const {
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
  } = editor;

  const [discardOpen, setDiscardOpen] = useState(false);
  const [leaveConfirmed, setLeaveConfirmed] = useState(false);
  const pendingLeaveActionRef = useRef<NavigationAction | null>(null);

  const [loadedTabs, setLoadedTabs] = useState<Set<TabId>>(
    () => new Set<TabId>(['ACCOUNT_PERMISSIONS']),
  );

  const [readyTabs, setReadyTabs] = useState<Set<TabId>>(() => new Set());

  const blockLeave = dirty && !saving && !leaveConfirmed;

  useLayoutEffect(() => {
    navigation.setOptions({ gestureEnabled: !blockLeave });
  }, [navigation, blockLeave]);

  usePreventRemove(blockLeave, ({ data }) => {
    pendingLeaveActionRef.current = data.action;
    setDiscardOpen(true);
  });

  const promptDiscard = useCallback((action: NavigationAction | null = null) => {
    if (!blockLeave || discardOpen) {
      return;
    }
    pendingLeaveActionRef.current = action;
    setDiscardOpen(true);
  }, [blockLeave, discardOpen]);

  const edgeSwipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dx > 10 && Math.abs(gesture.dy) < 24,
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx >= EDGE_SWIPE_DISTANCE) {
            promptDiscard(null);
          }
        },
      }),
    [promptDiscard],
  );

  useEffect(() => {
    if (!leaveConfirmed) {
      return;
    }
    const action = pendingLeaveActionRef.current;
    pendingLeaveActionRef.current = null;
    if (action) {
      navigation.dispatch(action);
    } else {
      navigation.goBack();
    }
  }, [leaveConfirmed, navigation]);

  function confirmDiscard() {
    setDiscardOpen(false);
    setLeaveConfirmed(true);
  }

  function cancelDiscard() {
    pendingLeaveActionRef.current = null;
    setDiscardOpen(false);
  }

  const selectTab = (tabId: TabId) => {
    setLoadedTabs(current => {
      if (current.has(tabId)) {
        return current;
      }
      const next = new Set(current);
      next.add(tabId);
      return next;
    });
    setActiveTab(tabId);
  };

  useEffect(() => {
    setLoadedTabs(new Set<TabId>(['ACCOUNT_PERMISSIONS']));
    setReadyTabs(new Set());
  }, [subject.type, subject.id]);

  useEffect(() => {
    if (!hydrated || readyTabs.has(activeTab)) {
      return;
    }

    let cancelled = false;
    const markTabReady = async () => {
      await artificialDelay();
      if (cancelled) {
        return;
      }
      setReadyTabs(current => {
        if (current.has(activeTab)) {
          return current;
        }
        const next = new Set(current);
        next.add(activeTab);
        return next;
      });
    };
    markTabReady();

    return () => {
      cancelled = true;
    };
  }, [activeTab, hydrated, readyTabs]);

  if ((loading && !data) || error || !data || !hydrated) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        {error ? (
          <View style={{ paddingTop: headerOffset, flex: 1 }}>
            <ErrorState error={error} onRetry={reload} />
          </View>
        ) : (
          <PermissionsSkeleton headerOffset={headerOffset} />
        )}
        <ScreenHeader
          title={t('permissions.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const { source, toast } = data;
  const tabLabels = PERMISSION_SEGMENT_TABS;

  if (!source || !tabContent) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <Text style={[styles.missing, { paddingTop: headerOffset + 20 }]}>
          Yetki verisi bulunamadı.
        </Text>
        <ScreenHeader
          title={t('permissions.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {snackbarVisible ? (
        <SafeAreaView
          edges={['top', 'left', 'right']}
          style={styles.snackbarSafe}
        >
          <View style={styles.snackbarSlot}>
            <Snackbar
              visible
              title={toast.title}
              message={toast.message}
              onDismiss={dismissSnackbar}
              position="inline"
            />
          </View>
        </SafeAreaView>
      ) : (
        <ScreenHeader
          title={t('permissions.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      )}

      <View
        style={[
          styles.segmentWrap,
          !snackbarVisible && { paddingTop: headerOffset + 12 },
          snackbarVisible && styles.segmentWrapAfterSnackbar,
        ]}
      >
        <View style={styles.segment}>
          {tabLabels.map(tab => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => selectTab(tab.id)}
                style={[styles.segmentItem, active && styles.segmentItemActive]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}
                >
                  {t(tab.labelKey)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.tabHost}>
        {tabLabels.map(tab => {
          if (!loadedTabs.has(tab.id)) {
            return null;
          }

          const TabScreen = PERMISSION_TAB_LOADERS[tab.id];
          const tabNode =
            source.tabs.find(item => item.tabId === tab.id) ?? null;
          if (!tabNode) {
            return null;
          }

          const active = activeTab === tab.id;

          const tabReady = readyTabs.has(tab.id);

          return (
            <View
              key={tab.id}
              style={[styles.tabPane, !active && styles.tabPaneHidden]}
              pointerEvents={active ? 'auto' : 'none'}
              accessibilityElementsHidden={!active}
              importantForAccessibility={
                active ? 'auto' : 'no-hide-descendants'
              }
            >
              {tabReady ? (
                <TabScreen
                  tab={tabNode}
                  enabledMap={enabledMap}
                  committedEnabled={committedEnabled}
                  limits={limits}
                  defaultMonthlyLimit={defaultMonthlyLimit}
                  saving={saving}
                  onToggle={toggle}
                  onLimitChange={changeLimit}
                />
              ) : (
                <PermissionsTabSkeleton tabId={tab.id} />
              )}
            </View>
          );
        })}
      </View>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={t('permissions.updateCard')}
          disabled={!dirty || saving}
          loading={saving}
          onPress={() => {
            void save();
          }}
        />
      </SafeAreaView>

      <AppModal
        visible={toggleConfirm !== null}
        variant="confirm"
        title={t('permissions.enableConfirmTitle')}
        message={toggleConfirm?.warning}
        primaryLabel={
          toggleConfirm?.next
            ? t('permissions.enableConfirm')
            : t('permissions.disableConfirm')
        }
        onPrimary={confirmToggle}
        secondaryLabel={t('permissions.enableCancel')}
        onSecondary={cancelToggle}
        onRequestClose={cancelToggle}
      />

      <AppModal
        visible={discardOpen}
        variant="confirm"
        title={t('permissions.discardTitle')}
        message={t('permissions.discardMessage')}
        primaryLabel={t('permissions.discardConfirm')}
        onPrimary={confirmDiscard}
        secondaryLabel={t('common.cancel')}
        onSecondary={cancelDiscard}
        onRequestClose={cancelDiscard}
      />

      {blockLeave ? (
        <View
          style={[edgeSwipeStyles.zone, { top: headerOffset }]}
          collapsable={false}
          {...edgeSwipeResponder.panHandlers}
        />
      ) : null}
    </View>
  );
}

const edgeSwipeStyles = StyleSheet.create({
  zone: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: EDGE_SWIPE_WIDTH,
    zIndex: 50,
  },
});
