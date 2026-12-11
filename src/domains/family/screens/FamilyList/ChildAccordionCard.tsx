import React, { useMemo } from 'react';
import { Image, LayoutAnimation, Platform, Pressable, UIManager, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formatBalance } from '@/domains/transactions/lib/transactions';
import { Text } from '@/shared/components/AppText';
import { Avatar } from '@/shared/components/Avatar';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { formatDayLabel } from '@/shared/i18n/format';
import { createStyles } from './styles';
import type { ChildAccordionCardProps } from './types';

const arrowRightIcon = require('@/shared/assets/icons/arrow-right.png');

const PENDING_STATUS = 'PENDING_APPROVAL';
const CLOSED_STATUS = 'CLOSED';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function DetailRow({
  label,
  value,
  styles,
}: {
  label: string;
  value: string;
  styles: ReturnType<typeof createStyles>;
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

export function ChildAccordionCard({
  item,
  expanded,
  onToggle,
  onEdit,
  onRemove,
}: ChildAccordionCardProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const isPending = item.status === PENDING_STATUS;
  const isClosed = item.status === CLOSED_STATUS;
  const badge =
    item.status === PENDING_STATUS
      ? t('family.pending')
      : item.status === CLOSED_STATUS
        ? t('family.closed')
        : null;

  const iban = (item.account?.iban ?? '').replace(/(.{4})/g, '$1 ').trim();

  function handleToggle() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onToggle(item);
  }

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={
          badge ? `${item.fullName}, ${badge}` : item.fullName
        }
        onPress={handleToggle}
        style={styles.cardHeader}
      >
        <Avatar
          name={item.fullName}
          uri={item.avatarUrl}
          isMember={!isPending && !isClosed}
          online={item.status === 'ACTIVE'}
        />
        <View style={styles.cardCopy}>
          <Text
            style={styles.name}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {item.fullName}
          </Text>
          {isPending ? null : (
            <Text
              style={styles.balance}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {isClosed
                ? t('family.accountClosed')
                : formatBalance(item.account?.balance ?? 0)}
            </Text>
          )}
        </View>
        <View style={styles.trailing}>
          {badge ? (
            <View
              style={[styles.pendingBadge, isClosed && styles.closedBadge]}
            >
              <Text
                style={[
                  styles.pendingBadgeText,
                  isClosed && styles.closedBadgeText,
                ]}
                numberOfLines={1}
              >
                {badge}
              </Text>
            </View>
          ) : null}
          <Image
            source={arrowRightIcon}
            style={[styles.arrowRight, expanded && styles.arrowExpanded]}
            resizeMode="contain"
            tintColor={colors.textPrimary}
          />
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.cardBody}>
          {isPending ? (
            <Text style={styles.pendingHint}>{t('family.pendingInfo')}</Text>
          ) : (
            <>
              <DetailRow
                label={t('family.birthDate')}
                value={formatDayLabel(item.birthDate)}
                styles={styles}
              />
              <DetailRow
                label={t('family.age')}
                value={String(item.age)}
                styles={styles}
              />
              <DetailRow
                label={t('family.identityNumber')}
                value={item.maskedIdentityNumber}
                styles={styles}
              />
              <DetailRow
                label={t('family.iban')}
                value={iban}
                styles={styles}
              />
              <DetailRow
                label={t('family.accountNumber')}
                value={item.account?.accountNumber ?? '—'}
                styles={styles}
              />
            </>
          )}

          <View style={styles.actionRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('family.edit')}
              onPress={() => onEdit(item)}
              style={styles.actionButton}
            >
              <Text style={styles.actionButtonText}>{t('family.edit')}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('family.remove')}
              onPress={() => onRemove(item)}
              style={[styles.actionButton, styles.actionButtonDanger]}
            >
              <Text
                style={[styles.actionButtonText, styles.actionButtonDangerText]}
              >
                {t('family.remove')}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
