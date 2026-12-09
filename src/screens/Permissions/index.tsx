import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Pressable, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Text } from '../../components/AppText';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '../../components/ScreenHeader';
import { Snackbar } from '../../components/Snackbar';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { KidsStackParamList } from '../../navigation/types';
import { createStyles } from './styles';
import { PERMISSION_TAB_LOADERS } from './tabs/registry';
import { usePermissionsEditor } from '../../hooks/usePermissionsEditor';
import type { TabId } from './types';

type Props = NativeStackScreenProps<KidsStackParamList, 'Permissions'>;

function subjectFromParams(
  params: Props['route']['params'],
): { type: 'child'; id: string } | { type: 'parent'; id: string } {
  if ('parentId' in params && params.parentId) {
    return { type: 'parent', id: params.parentId };
  }
  if ('childId' in params && params.childId) {
    return { type: 'child', id: params.childId };
  }
  throw new Error('Permissions requires childId or parentId');
}

export function Permissions({ navigation, route }: Props) {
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
  } = editor;

  /** Keep visited tabs mounted after first lazy load (cache + state). */
  const [loadedTabs, setLoadedTabs] = useState<Set<TabId>>(
    () => new Set<TabId>(['ACCOUNT_PERMISSIONS']),
  );

  useEffect(() => {
    setLoadedTabs(current => {
      if (current.has(activeTab)) {
        return current;
      }
      const next = new Set(current);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  useEffect(() => {
    setLoadedTabs(new Set<TabId>(['ACCOUNT_PERMISSIONS']));
  }, [subject.type, subject.id]);

  if ((loading && !data) || error || !data || !hydrated) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={{ paddingTop: headerOffset, flex: 1 }}>
          {error ? (
            <ErrorState error={error} onRetry={reload} />
          ) : (
            <LoadingState />
          )}
        </View>
        <ScreenHeader
          title="Limit ve Yetki İşlemleri"
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const { source, tabLabels, toast } = data;

  if (!source || !tabContent) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <Text style={[styles.missing, { paddingTop: headerOffset + 20 }]}>
          Yetki verisi bulunamadı.
        </Text>
        <ScreenHeader
          title="Limit ve Yetki İşlemleri"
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
          title="Limit ve Yetki İşlemleri"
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
                onPress={() => setActiveTab(tab.id)}
                style={[styles.segmentItem, active && styles.segmentItemActive]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    active && styles.segmentTextActive,
                  ]}
                >
                  {tab.label}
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
              <Suspense fallback={<LoadingState />}>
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
              </Suspense>
            </View>
          );
        })}
      </View>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label="Kart Ayarlarını Güncelle"
          disabled={!dirty || saving}
          loading={saving}
          onPress={() => {
            void save();
          }}
        />
      </SafeAreaView>
    </View>
  );
}
