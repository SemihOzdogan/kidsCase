import React from 'react';
import {
  Image,
  ScrollView,
  Switch,
  View,
  type ImageSourcePropType,
  type ImageStyle,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '../../../components/AppText';
import { MoneyInput } from '../../../components/MoneyInput';
import { useAppTheme } from '../../../hooks/useAppTheme';
import type {
  CardSummary,
  PermissionItem,
  PermissionsTabProps,
  SpendingLimit,
} from '../types';

export type CardTabStyles = {
  content: StyleProp<ViewStyle>;
  sectionLabel: StyleProp<TextStyle>;
  sectionSpaced: StyleProp<TextStyle>;
  group: StyleProp<ViewStyle>;
  cardSummary: StyleProp<ViewStyle>;
  cardThumb: StyleProp<ImageStyle>;
  cardSummaryMain: StyleProp<ViewStyle>;
  cardName: StyleProp<TextStyle>;
  cardMasked: StyleProp<TextStyle>;
  cardSummaryMeta: StyleProp<ViewStyle>;
  cardAmount: StyleProp<TextStyle>;
  statusBadge: StyleProp<ViewStyle>;
  statusBadgeActive: StyleProp<ViewStyle>;
  statusBadgePassive: StyleProp<ViewStyle>;
  statusBadgeText: StyleProp<TextStyle>;
  statusBadgeTextActive: StyleProp<TextStyle>;
  statusBadgeTextPassive: StyleProp<TextStyle>;
  spendingLimitWrap: StyleProp<ViewStyle>;
  spendingLimitCard: StyleProp<ViewStyle>;
  row: StyleProp<ViewStyle>;
  rowDivider: StyleProp<ViewStyle>;
  rowCopy: StyleProp<ViewStyle>;
  rowTitle: StyleProp<TextStyle>;
};

export type CardSwitchColors = {
  trackFalse: string;
  trackTrue: string;
  thumb: string;
  thumbOff: string;
};

type Props = PermissionsTabProps & {
  cardThumb: ImageSourcePropType;
  fallbackSectionTitle: string;
  fallbackLimitSectionTitle: string;
  styles: CardTabStyles;
  switchColors: CardSwitchColors;
};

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
}: Props) {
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
    <ScrollView contentContainerStyle={styles.content}>
      {cardSummary ? (
        <View style={styles.cardSummary}>
          <Image
            source={cardThumb}
            style={styles.cardThumb}
            resizeMode="cover"
          />
          <View style={styles.cardSummaryMain}>
            <Text style={styles.cardName}>{cardSummary.cardName}</Text>
            <Text style={styles.cardMasked}>{cardSummary.maskedNumber}</Text>
          </View>
          <View style={styles.cardSummaryMeta}>
            {cardSummary.formattedAmount ? (
              <Text style={styles.cardAmount}>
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
            ? enabledMap[permission.dependsOn] !== false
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
