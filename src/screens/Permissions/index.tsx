import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StatusBar,
  Switch,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import permissionsMock from '../../mock-data/permissions.json';
import { Text, TextInput } from '../../components/AppText';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import type { KidsStackParamList } from '../../navigation/types';
import { styles, switchColors } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Permissions'>;
type TabId = 'ACCOUNT_PERMISSIONS' | 'CARD_PERMISSIONS' | 'VIRTUAL_CARD';

const tabLabels: { id: TabId; label: string }[] = [
  { id: 'ACCOUNT_PERMISSIONS', label: 'Cüzdan' },
  { id: 'CARD_PERMISSIONS', label: 'Fiziksel Kart' },
  { id: 'VIRTUAL_CARD', label: 'Sanal Kart' },
];

export function Permissions({ navigation, route }: Props) {
  const source =
    permissionsMock.permissionsByChild[
      route.params.childId as keyof typeof permissionsMock.permissionsByChild
    ];
  const [activeTab, setActiveTab] = useState<TabId>('ACCOUNT_PERMISSIONS');
  const [dirty, setDirty] = useState(false);
  const [enabledMap, setEnabledMap] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    source?.tabs.forEach(tab => {
      initial[tab.masterToggle.id] = tab.masterToggle.isEnabled;
      tab.permissions.forEach(permission => {
        initial[permission.id] = permission.isEnabled;
      });
    });
    return initial;
  });
  const [limits, setLimits] = useState<Record<string, string>>({
    perm_money_transfer: '1.000.000,00',
  });

  const tabContent = useMemo(() => {
    if (!source) {
      return null;
    }
    if (activeTab === 'VIRTUAL_CARD') {
      return source.tabs.find(tab => tab.tabId === 'CARD_PERMISSIONS') ?? null;
    }
    return source.tabs.find(tab => tab.tabId === activeTab) ?? null;
  }, [activeTab, source]);

  function toggle(id: string, next: boolean, warning?: string) {
    if (next && warning) {
      Alert.alert('Onay', warning, [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Onayla',
          onPress: () => {
            setEnabledMap(current => ({ ...current, [id]: true }));
            setDirty(true);
          },
        },
      ]);
      return;
    }
    setEnabledMap(current => ({ ...current, [id]: next }));
    setDirty(true);
  }

  function save() {
    const modal = source?.notifications.saveConfirmationModal;
    Alert.alert(
      modal?.title ?? 'Kaydet',
      modal?.description ?? 'Değişiklikler uygulanacak.',
      [
        {
          text: modal?.cancelButtonText ?? 'Vazgeç',
          style: 'cancel',
        },
        {
          text: modal?.confirmButtonText ?? 'Onayla',
          onPress: () => {
            setDirty(false);
            Alert.alert(
              source?.notifications.saveSuccessToast.title ?? 'Kaydedildi',
              source?.notifications.saveSuccessToast.message,
            );
          },
        },
      ],
    );
  }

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
    </View>
  );
}

