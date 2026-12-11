import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppModal } from '@/shared/components/AppModal';
import { Text } from '@/shared/components/AppText';
import { Avatar } from '@/shared/components/Avatar';
import { ErrorState } from '@/shared/components/ErrorState';
import { Icon } from '@/shared/components/Icon';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '@/shared/components/ScreenHeader';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { getRemovedChildren, registerChildren } from '@/shared/services';
import { selectChildrenRevision, useChildrenStore } from '@/shared/store';
import { FamilyListSkeleton } from '@/domains/family/screens/FamilyList/FamilyListSkeleton';
import { createStyles } from './styles';
import type { RemovedMembersScreenProps } from './types';

type RemovedChild = Awaited<ReturnType<typeof getRemovedChildren>>[number];

export function RemovedMembers({ navigation }: RemovedMembersScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [exiting, setExiting] = useState(false);
  const frozenListRef = useRef<RemovedChild[] | null>(null);
  const { data, loading, error, reload } = useServiceQuery(
    () => getRemovedChildren(),
    [childrenRevision, i18n.language],
  );

  useEffect(() => {
    if (!data || submitting || exiting) {
      return;
    }
    const available = new Set(data.map(item => item.id));
    setSelectedIds(prev => {
      const next = prev.filter(id => available.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [data, submitting, exiting]);

  const hasSelection = selectedIds.length > 0;
  const {
    discardOpen,
    confirmDiscard,
    cancelDiscard,
    edgeSwipeOverlay,
  } = useDiscardGuard(hasSelection && !submitting && !exiting, {
    headerOffset,
  });

  function toggleSelected(id: string) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id],
    );
  }

  async function onConfirmAdd() {
    if (selectedIds.length === 0 || submitting || exiting) {
      return;
    }
    if (data) {
      frozenListRef.current = data;
    }
    setSubmitting(true);
    let didExit = false;
    try {
      const registered = await registerChildren(selectedIds);
      if (registered.length > 0) {
        didExit = true;
        setExiting(true);
        navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [
              { name: 'MainTabs', params: { screen: 'Home' } },
              { name: 'FamilyList' },
            ],
          }),
        );
        return;
      }
    } finally {
      if (!didExit) {
        setSubmitting(false);
        frozenListRef.current = null;
      }
    }
  }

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
          title={t('family.removedTitle')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const listData =
    (submitting || exiting) && frozenListRef.current
      ? frozenListRef.current
      : data;
  const selectedCount = selectedIds.length;

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <FlatList
        style={styles.listView}
        data={listData}
        keyExtractor={item => item.id}
        extraData={selectedIds}
        contentContainerStyle={[styles.list, { paddingTop: headerOffset + 8 }]}
        scrollIndicatorInsets={{ top: headerOffset }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyCopy}>{t('family.removedEmpty')}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const selected = selectedIds.includes(item.id);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={item.fullName}
              onPress={() => toggleSelected(item.id)}
              style={[styles.card, selected && styles.cardSelected]}
            >
              <Avatar name={item.fullName} uri={item.avatarUrl} />
              <View style={styles.cardCopy}>
                <Text
                  style={styles.name}
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {item.fullName}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {item.maskedIdentityNumber}
                </Text>
              </View>
              <View
                style={[styles.checkbox, selected && styles.checkboxSelected]}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {selected ? (
                  <Icon name="check" size={16} color={colors.onInk} />
                ) : null}
              </View>
            </Pressable>
          );
        }}
      />
      <ScreenHeader
        title={t('family.removedTitle')}
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={
            selectedCount > 0
              ? t('family.readdSelectedCount', { count: selectedCount })
              : t('family.readdSelected')
          }
          disabled={selectedCount === 0 || listData.length === 0}
          loading={submitting}
          onPress={() => {
            onConfirmAdd();
          }}
        />
      </SafeAreaView>

      <AppModal
        visible={discardOpen}
        variant="confirm"
        title={t('family.discardSelectionTitle')}
        message={t('family.discardSelectionMessage')}
        primaryLabel={t('family.discardSelectionConfirm')}
        onPrimary={confirmDiscard}
        secondaryLabel={t('common.cancel')}
        onSecondary={cancelDiscard}
        onRequestClose={cancelDiscard}
      />

      {edgeSwipeOverlay}
    </View>
  );
}
