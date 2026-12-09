import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { formatBalance } from '../../../transactions';
import { AppModal } from '../../components/AppModal';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { ErrorState } from '../../components/ErrorState';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '../../components/ScreenHeader';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import {
  canAddMoreChildren,
  getOnboarding,
  getRegisteredChildren,
  type RegisteredChild,
} from '../../services';
import { selectChildrenRevision, useChildrenStore } from '../../store';
import { FamilyListSkeleton } from './FamilyListSkeleton';
import { createStyles } from './styles';

const emptyFamilyAvatarArt = require('../../assets/images/emptyFamilyAvatar.png');
const waitingApproveArt = require('../../assets/images/waitingApprove.png');
const arrowRightIcon = require('../../assets/icons/arrow-right.png');

const PENDING_STATUS = 'PENDING_APPROVAL';
const CLOSED_STATUS = 'CLOSED';

type Props = NativeStackScreenProps<KidsStackParamList, 'FamilyList'>;

export function FamilyList({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const [pendingChild, setPendingChild] = useState<RegisteredChild | null>(
    null,
  );
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [children, canAddMore, onboarding] = await Promise.all([
      getRegisteredChildren(),
      canAddMoreChildren(),
      getOnboarding(),
    ]);
    return { children, canAddMore, onboarding };
  }, [childrenRevision, i18n.language]);

  if (loading || error || !data) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={{ flex: 1 }}>
          {loading ? (
            <FamilyListSkeleton headerOffset={headerOffset} />
          ) : (
            <View style={{ paddingTop: headerOffset, flex: 1 }}>
              <ErrorState error={error} onRetry={reload} />
            </View>
          )}
        </View>
        <ScreenHeader
          title={t('family.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const { children, canAddMore, onboarding } = data;

  function onPressChild(item: RegisteredChild) {
    if (item.status === PENDING_STATUS) {
      setPendingChild(item);
      return;
    }
    navigation.navigate('ChildDetail', {
      childId: item.id,
      childName: item.fullName,
    });
  }

  function statusBadge(item: RegisteredChild): string | null {
    if (item.status === PENDING_STATUS) {
      return t('family.pending');
    }
    if (item.status === CLOSED_STATUS) {
      return t('family.closed');
    }
    return null;
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <FlatList
        style={styles.listView}
        data={children}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.list, { paddingTop: headerOffset + 8 }]}
        scrollIndicatorInsets={{ top: headerOffset }}
        ListHeaderComponent={
          children.length > 0 ? (
            <Text style={styles.sectionLabel}>{t('family.title')}</Text>
          ) : (
            <View />
          )
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Image
              source={emptyFamilyAvatarArt}
              style={styles.emptyArt}
              resizeMode="contain"
            />
            <Text style={styles.emptyTitle}>
              {onboarding.emptyState.title}
            </Text>
            <Text style={styles.emptyCopy}>
              {onboarding.emptyState.description}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isPending = item.status === PENDING_STATUS;
          const isClosed = item.status === CLOSED_STATUS;
          const badge = statusBadge(item);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                badge ? `${item.fullName}, ${badge}` : item.fullName
              }
              onPress={() => onPressChild(item)}
              style={styles.card}
            >
              <Avatar
                name={item.fullName}
                uri={item.avatarUrl}
                isMember={!isPending && !isClosed}
                online={item.status === 'ACTIVE'}
              />
              <View style={styles.cardCopy}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.fullName}
                </Text>
                <Text style={styles.balance}>
                  {isClosed
                    ? t('family.accountClosed')
                    : formatBalance(item.account.balance)}
                </Text>
              </View>
              <View style={styles.trailing}>
                {badge ? (
                  <View
                    style={[
                      styles.pendingBadge,
                      isClosed && styles.closedBadge,
                    ]}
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
                  style={styles.arrowRight}
                  resizeMode="contain"
                  tintColor={colors.textPrimary}
                />
              </View>
            </Pressable>
          );
        }}
      />
      <ScreenHeader
        title={t('family.title')}
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={onboarding.ctaText}
          disabled={!canAddMore}
          onPress={() => navigation.push('AddChild')}
        />
      </SafeAreaView>

      <AppModal
        visible={pendingChild != null}
        illustration={waitingApproveArt}
        title={t('common.info')}
        message={t('family.pendingInfo')}
        primaryLabel={t('common.ok')}
        onPrimary={() => setPendingChild(null)}
        secondaryLabel={t('family.remind')}
        secondaryVariant="outline"
        onSecondary={() => setPendingChild(null)}
        onRequestClose={() => setPendingChild(null)}
      />
    </View>
  );
}
