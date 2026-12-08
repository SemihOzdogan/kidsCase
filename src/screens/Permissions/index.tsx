import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  Switch,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, TextInput } from '../../components/AppText';
import { AppModal } from '../../components/AppModal';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import {
  getPermissionsByChildId,
  getPermissionsData,
} from '../../services';
import type { PermissionSegmentTab } from '../../services';
import { styles, switchColors } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Permissions'>;
type TabId = PermissionSegmentTab['id'];

type DialogState =
  | {
      kind: 'enable';
      permissionId: string;
      title: string;
      message: string;
    }
  | {
      kind: 'save';
      title: string;
      message: string;
      confirmLabel: string;
      cancelLabel: string;
    }
  | {
      kind: 'saved';
      title: string;
      message: string;
    }
  | null;

export function Permissions({ navigation, route }: Props) {
  const childId = route.params.childId;
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [source, permissionsData] = await Promise.all([
      getPermissionsByChildId(childId),
      getPermissionsData(),
    ]);
    return {
      source,
      tabLabels: permissionsData.segmentTabs,
    };
  }, [childId]);

  const [activeTab, setActiveTab] = useState<TabId>('ACCOUNT_PERMISSIONS');
  const [dirty, setDirty] = useState(false);
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>({});
  const [limits, setLimits] = useState<Record<string, string>>({
    perm_money_transfer: '1.000.000,00',
  });
  const [hydrated, setHydrated] = useState(false);
  const [dialog, setDialog] = useState<DialogState>(null);

  useEffect(() => {
    if (loading) {
      setHydrated(false);
      return;
    }
    if (!data || hydrated) {
      return;
    }
    if (data.source) {
      const initial: Record<string, boolean> = {};
      data.source.tabs.forEach(tab => {
        initial[tab.masterToggle.id] = tab.masterToggle.isEnabled;
        tab.permissions.forEach(permission => {
          initial[permission.id] = permission.isEnabled;
        });
      });
      setEnabledMap(initial);
    }
    setHydrated(true);
  }, [data, hydrated, loading]);

  const tabContent = useMemo(() => {
    if (!data?.source) {
      return null;
    }
    if (activeTab === 'VIRTUAL_CARD') {
      return (
        data.source.tabs.find(tab => tab.tabId === 'CARD_PERMISSIONS') ?? null
      );
    }
    return data.source.tabs.find(tab => tab.tabId === activeTab) ?? null;
  }, [activeTab, data]);

  function toggle(id: string, next: boolean, warning?: string) {
    if (next && warning) {
      setDialog({
        kind: 'enable',
        permissionId: id,
        title: 'Onay',
        message: warning,
      });
      return;
    }
    setEnabledMap(current => ({ ...current, [id]: next }));
    setDirty(true);
  }

  function save() {
    const modal = data?.source?.notifications.saveConfirmationModal;
    setDialog({
      kind: 'save',
      title: modal?.title ?? 'Kaydet',
      message: modal?.description ?? 'Değişiklikler uygulanacak.',
      confirmLabel: modal?.confirmButtonText ?? 'Onayla',
      cancelLabel: modal?.cancelButtonText ?? 'Vazgeç',
    });
  }

  function closeDialog() {
    setDialog(null);
  }

  function confirmDialog() {
    if (!dialog) {
      return;
    }

    if (dialog.kind === 'enable') {
      setEnabledMap(current => ({
        ...current,
        [dialog.permissionId]: true,
      }));
      setDirty(true);
      setDialog(null);
      return;
    }

    if (dialog.kind === 'save') {
      setDirty(false);
      setDialog({
        kind: 'saved',
        title:
          data?.source?.notifications.saveSuccessToast.title ?? 'Kaydedildi',
        message:
          data?.source?.notifications.saveSuccessToast.message ??
          'Değişiklikler kaydedildi.',
      });
      return;
    }

    setDialog(null);
  }

  if (loading || error || !data || !hydrated) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title="Limit ve Yetki İşlemleri"
          onBack={() => navigation.goBack()}
        />
        {loading || (!error && !hydrated) ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
      </View>
    );
  }

  const { source, tabLabels } = data;

  if (!source || !tabContent) {
    return (
      <View style={styles.page}>
        <ScreenHeader
          title="Limit ve Yetki İşlemleri"
          onBack={() => navigation.goBack()}
        />
        <Text style={styles.missing}>Yetki verisi bulunamadı.</Text>
      </View>
    );
  }

  const sectionTitle =
    activeTab === 'ACCOUNT_PERMISSIONS'
      ? 'Cüzdan İşlem Yetkileri'
      : activeTab === 'CARD_PERMISSIONS'
        ? 'Fiziksel Kart Yetkileri'
        : 'Sanal Kart Yetkileri';

  const dialogPrimaryLabel =
    dialog?.kind === 'enable'
      ? 'Onayla'
      : dialog?.kind === 'save'
        ? dialog.confirmLabel
        : 'Tamam';

  const dialogSecondaryLabel =
    dialog?.kind === 'enable'
      ? 'Vazgeç'
      : dialog?.kind === 'save'
        ? dialog.cancelLabel
        : undefined;

  return (
    <View style={styles.page}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader
        title="Limit ve Yetki İşlemleri"
        onBack={() => navigation.goBack()}
      />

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

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>{sectionTitle}</Text>
        <View style={styles.group}>
          <View style={[styles.row, styles.rowDivider]}>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{tabContent.masterToggle.title}</Text>
              <Text style={styles.rowDescription}>
                {tabContent.masterToggle.description}
              </Text>
            </View>
            <Switch
              value={enabledMap[tabContent.masterToggle.id]}
              onValueChange={value =>
                toggle(tabContent.masterToggle.id, value)
              }
              trackColor={{
                false: switchColors.trackFalse,
                true: switchColors.trackTrue,
              }}
              thumbColor={switchColors.thumb}
            />
          </View>

          {tabContent.permissions.map((permission, index) => {
            const parentEnabled =
              enabledMap[permission.dependsOn ?? tabContent.masterToggle.id] !==
              false;
            const enabled = enabledMap[permission.id] && parentEnabled;
            return (
              <View key={permission.id}>
                <View
                  style={[
                    styles.row,
                    index < tabContent.permissions.length - 1 &&
                      !enabled &&
                      styles.rowDivider,
                  ]}
                >
                  <View style={styles.rowCopy}>
                    <Text style={styles.rowTitle}>{permission.title}</Text>
                    <Text style={styles.rowDescription}>
                      {permission.description}
                    </Text>
                  </View>
                  <Switch
                    disabled={!parentEnabled}
                    value={enabled}
                    onValueChange={value =>
                      toggle(
                        permission.id,
                        value,
                        permission.requiresConfirmationOnEnable
                          ? permission.confirmationWarning
                          : undefined,
                      )
                    }
                    trackColor={{
                      false: switchColors.trackFalse,
                      true: switchColors.trackTrue,
                    }}
                    thumbColor={switchColors.thumb}
                  />
                </View>
                {enabled && permission.id === 'perm_money_transfer' && (
                  <View style={styles.limitBox}>
                    <Text style={styles.limitLabel}>
                      Para Gönderme Limiti (Aylık)
                    </Text>
                    <TextInput
                      value={limits.perm_money_transfer}
                      onChangeText={value => {
                        setLimits(current => ({
                          ...current,
                          perm_money_transfer: value,
                        }));
                        setDirty(true);
                      }}
                      keyboardType="decimal-pad"
                      style={styles.limitInput}
                    />
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label="Kart Ayarlarını Güncelle"
          disabled={!dirty}
          onPress={save}
        />
      </SafeAreaView>

      <AppModal
        visible={dialog !== null}
        variant={
          dialog?.kind === 'saved'
            ? 'success'
            : dialog?.kind === 'enable' || dialog?.kind === 'save'
              ? 'confirm'
              : 'none'
        }
        title={dialog?.title ?? ''}
        message={dialog?.message}
        primaryLabel={dialogPrimaryLabel}
        onPrimary={confirmDialog}
        secondaryLabel={dialogSecondaryLabel}
        onSecondary={closeDialog}
        onRequestClose={closeDialog}
      />
    </View>
  );
}
