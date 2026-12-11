import React from 'react';
import {
  Image,
  ScrollView,
  Switch,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '@/shared/components/AppText';
import { MoneyInput } from '@/domains/permissions/components/MoneyInput';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import type {
  CardPermissionsPanelProps,
  CardSummary,
  PermissionItem,
  SpendingLimit,
} from '@/domains/permissions/screens/Permissions/types';

export function CardPermissionsPanel({
  tab,
  enabledMap,
  committedEnabled,
  limits,
  defaultMonthlyLimit,
  saving,
  onToggle,
  onLimitChange,
  cardThumb,
  fallbackSectionTitle,
  fallbackLimitSectionTitle,
  styles,
  switchColors,
}: CardPermissionsPanelProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const sectionTitle =
    ('tabTitle' in tab && tab.tabTitle) || fallbackSectionTitle;
  const permissions = tab.permissions as PermissionItem[];
  const cardSummary =
    'cardSummary' in tab ? (tab.cardSummary as CardSummary) : null;
  const spendingLimit =
    'spendingLimit' in tab ? (tab.spendingLimit as SpendingLimit) : null;
  const limitSectionTitle =
    'limitSectionTitle' in tab && typeof tab.limitSectionTitle === 'string'
      ? tab.limitSectionTitle
      : fallbackLimitSectionTitle;

  const cardIsActive = cardSummary?.activePermissionId
    ? Boolean(committedEnabled[cardSummary.activePermissionId])
    : true;
  const draftCardActive = cardSummary?.activePermissionId
    ? Boolean(enabledMap[cardSummary.activePermissionId])
    : true;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {cardSummary ? (
        <View style={styles.cardSummary}>
          <Image
            source={cardThumb}
            style={styles.cardThumb}
            resizeMode="cover"
          />
          <View style={styles.cardSummaryMain}>
            <Text
              style={styles.cardName}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {cardSummary.cardName}
            </Text>
            <Text
              style={styles.cardMasked}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {cardSummary.maskedNumber}
            </Text>
          </View>
          <View style={styles.cardSummaryMeta}>
            {cardSummary.formattedAmount ? (
              <Text
                style={styles.cardAmount}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {cardSummary.formattedAmount}
              </Text>
            ) : null}
            <View
              style={[
                styles.statusBadge,
                cardIsActive
                  ? styles.statusBadgeActive
                  : styles.statusBadgePassive,
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  cardIsActive
                    ? styles.statusBadgeTextActive
                    : styles.statusBadgeTextPassive,
                ]}
              >
                {cardIsActive
                  ? t('permissions.active')
                  : t('permissions.inactive')}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {spendingLimit ? (
        <View style={styles.spendingLimitWrap}>
          <Text style={styles.sectionLabel}>{limitSectionTitle}</Text>
          <View style={styles.spendingLimitCard}>
            <MoneyInput
              label={spendingLimit.limitLabel}
              value={limits[spendingLimit.id] ?? defaultMonthlyLimit}
              onChangeValue={value => onLimitChange(spendingLimit.id, value)}
              editable={!saving && draftCardActive}
              labelSurfaceColor={colors.white}
            />
          </View>
        </View>
      ) : null}

      <Text
        style={[
          styles.sectionLabel,
          (cardSummary || spendingLimit) && styles.sectionSpaced,
        ]}
      >
        {sectionTitle}
      </Text>
      <View style={styles.group}>
        {permissions.map((permission, index) => {
          const parentEnabled = permission.dependsOn
            ? Boolean(enabledMap[permission.dependsOn])
            : true;
          const enabled = Boolean(enabledMap[permission.id] && parentEnabled);
          const isLast = index === permissions.length - 1;

          return (
            <View
              key={permission.id}
              style={[styles.row, !isLast && styles.rowDivider]}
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
          );
        })}
      </View>
    </ScrollView>
  );
}
