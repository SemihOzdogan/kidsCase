import React, { useMemo } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '@/shared/components/AppText';
import { MoneyInput } from '@/domains/permissions/components/MoneyInput';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type {
  MasterToggle,
  PermissionItem,
  PermissionsTabProps,
} from '@/domains/permissions/screens/Permissions/types';
import { createStyles, createSwitchColors } from './styles';

export default function WalletTab({
  tab,
  enabledMap,
  limits,
  defaultMonthlyLimit,
  saving,
  onToggle,
  onLimitChange,
}: PermissionsTabProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const switchColors = useMemo(() => createSwitchColors(colors), [colors]);
  const sectionTitle =
    ('tabTitle' in tab && tab.tabTitle) ||
    t('content.permission.tab.ACCOUNT_PERMISSIONS');
  const permissions = tab.permissions as PermissionItem[];
  const masterToggle =
    'masterToggle' in tab && tab.masterToggle
      ? (tab.masterToggle as MasterToggle)
      : null;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.sectionLabel}>{sectionTitle}</Text>
      <View style={styles.group}>
        {masterToggle ? (
          <View style={[styles.row, styles.rowDivider]}>
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle}>{masterToggle.title}</Text>
              {masterToggle.description ? (
                <Text style={styles.rowDescription}>
                  {masterToggle.description}
                </Text>
              ) : null}
            </View>
            <Switch
              value={Boolean(enabledMap[masterToggle.id])}
              onValueChange={value => onToggle(masterToggle.id, value)}
              trackColor={{
                false: switchColors.trackFalse,
                true: switchColors.trackTrue,
              }}
              thumbColor={
                enabledMap[masterToggle.id]
                  ? switchColors.thumb
                  : switchColors.thumbOff
              }
              ios_backgroundColor={switchColors.trackFalse}
            />
          </View>
        ) : null}

        {permissions.map((permission, index) => {
          const parentEnabled = permission.dependsOn
            ? Boolean(enabledMap[permission.dependsOn])
            : true;
          const enabled = Boolean(enabledMap[permission.id] && parentEnabled);
          const showLimit = Boolean(permission.limitLabel && enabled);
          const isLast = index === permissions.length - 1;

          return (
            <View key={permission.id}>
              <View
                style={[styles.row, !showLimit && !isLast && styles.rowDivider]}
              >
                <View style={styles.rowCopy}>
                  <Text style={styles.rowTitle}>{permission.title}</Text>
                </View>
                <Switch
                  disabled={!parentEnabled || saving}
                  value={enabled}
                  onValueChange={value => onToggle(permission.id, value)}
                  trackColor={{
                    false: switchColors.trackFalse,
                    true: switchColors.trackTrue,
                  }}
                  thumbColor={
                    enabled ? switchColors.thumb : switchColors.thumbOff
                  }
                  ios_backgroundColor={switchColors.trackFalse}
                />
              </View>

              {showLimit ? (
                <MoneyInput
                  label={permission.limitLabel!}
                  value={limits[permission.id] ?? defaultMonthlyLimit}
                  onChangeValue={value => onLimitChange(permission.id, value)}
                  editable={!saving}
                  style={[
                    styles.moneyInput,
                    !isLast && styles.moneyInputSpaced,
                  ]}
                />
              ) : null}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
