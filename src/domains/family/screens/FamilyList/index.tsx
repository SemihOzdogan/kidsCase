import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Platform,
  StatusBar,
  UIManager,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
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
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { getOnboarding, removeChild, type RegisteredChild } from '@/shared/services';
import {
  selectCanAddMoreChildren,
  selectChildrenRevision,
  useChildrenStore,
} from '@/shared/store';
import { ChildAccordionCard } from './ChildAccordionCard';
import { FamilyListSkeleton } from './FamilyListSkeleton';
import { createStyles } from './styles';
import type { FamilyListScreenProps, ListModal } from './types';

const waitingApproveArt = require('@/shared/assets/images/waitingApprove.png');

const PENDING_STATUS = 'PENDING_APPROVAL';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export function FamilyList({ navigation }: FamilyListScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const canAddMore = useChildrenStore(selectCanAddMoreChildren);
  const hasRemovedMembers = useChildrenStore(s => s.removedChildIds.length > 0);
  // Derive from revision — getChildrenData() always returns a new array ref.
  const children = useMemo(
    () => useChildrenStore.getState().getChildrenData().registeredChildren,
    [childrenRevision],
  );
  const maxAllowedChildren = useMemo(
    () =>
      useChildrenStore.getState().getChildrenData().parentInfo
        .maxAllowedChildren,
    [childrenRevision],
  );
  const [expandedChildId, setExpandedChildId] = useState<string | null>(null);
  const [listModal, setListModal] = useState<ListModal>(null);
  const [addChoiceOpen, setAddChoiceOpen] = useState(false);
  const [limitReachedOpen, setLimitReachedOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const leavingToOnboardingRef = useRef(false);
  const { data, loading, error, reload } = useServiceQuery(
    () => getOnboarding(),
    [childrenRevision, i18n.language],
  );

  const goToOnboarding = useCallback(() => {
    if (leavingToOnboardingRef.current) {
      return;
    }
    leavingToOnboardingRef.current = true;
    navigation.replace('Onboarding');
  }, [navigation]);

  useEffect(() => {
    if (children.length === 0) {
      goToOnboarding();
    }
  }, [children.length, goToOnboarding]);

  useFocusEffect(
    useCallback(() => {
      setExpandedChildId(null);
    }, []),
  );

  if (children.length === 0) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <FamilyListSkeleton headerOffset={headerOffset} />
        <ScreenHeader
          title={t('family.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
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
          title={t('family.title')}
          onBack={() => navigation.goBack()}
          {...OVERLAY_HEADER_PROPS}
        />
      </View>
    );
  }

  const onboarding = data;
  const modalChild =
    listModal && 'child' in listModal ? listModal.child : null;

  function onToggleChild(item: RegisteredChild) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedChildId(prev => (prev === item.id ? null : item.id));
  }

  function onEditChild(item: RegisteredChild) {
    if (item.status === PENDING_STATUS) {
      setListModal({ type: 'pending', child: item });
      return;
    }
    navigation.navigate('ChildDetail', {
      childId: item.id,
      childName: item.fullName,
    });
  }

  function onRemoveChild(item: RegisteredChild) {
    setListModal({ type: 'confirmRemove', child: item });
  }

  function onPressAddMember() {
    if (!canAddMore) {
      setLimitReachedOpen(true);
      return;
    }
    if (hasRemovedMembers) {
      setAddChoiceOpen(true);
      return;
    }
    navigation.push('AddChild');
  }

  async function confirmRemoveChild() {
    if (!modalChild || busy) {
      return;
    }
    const removingId = modalChild.id;
    const wasLast = children.length === 1;
    setBusy(true);
    try {
      const result = await removeChild(removingId);
      if (result.status === 'blocked') {
        setListModal(null);
        return;
      }
      setListModal(null);
      setExpandedChildId(prev => (prev === removingId ? null : prev));
      if (wasLast) {
        goToOnboarding();
        return;
      }
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <FlatList
        style={styles.listView}
        data={children}
        keyExtractor={item => item.id}
        extraData={expandedChildId}
        contentContainerStyle={[styles.list, { paddingTop: headerOffset + 8 }]}
        scrollIndicatorInsets={{ top: headerOffset }}
        ListHeaderComponent={
          <Text style={styles.sectionLabel}>{t('family.title')}</Text>
        }
        renderItem={({ item }) => (
          <ChildAccordionCard
            item={item}
            expanded={expandedChildId === item.id}
            onToggle={onToggleChild}
            onEdit={onEditChild}
            onRemove={onRemoveChild}
          />
        )}
      />
      <ScreenHeader
        title={t('family.title')}
        onBack={() => navigation.goBack()}
        {...OVERLAY_HEADER_PROPS}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label={onboarding.ctaText}
          onPress={onPressAddMember}
        />
      </SafeAreaView>

      <AppModal
        visible={limitReachedOpen}
        variant="confirm"
        title={t('family.limitReachedTitle')}
        message={t('family.limitReachedMessage', {
          count: maxAllowedChildren,
        })}
        primaryLabel={t('common.ok')}
        onPrimary={() => setLimitReachedOpen(false)}
        onRequestClose={() => setLimitReachedOpen(false)}
      />

      <AppModal
        visible={addChoiceOpen}
        title={t('family.addChoiceTitle')}
        message={t('family.addChoiceMessage')}
        primaryLabel={t('family.addNewMember')}
        onPrimary={() => {
          setAddChoiceOpen(false);
          navigation.push('AddChild');
        }}
        secondaryLabel={t('family.addRemovedMembers')}
        secondaryVariant="outline"
        onSecondary={() => {
          setAddChoiceOpen(false);
          navigation.push('RemovedMembers');
        }}
        onRequestClose={() => setAddChoiceOpen(false)}
      />

      <AppModal
        visible={listModal?.type === 'pending'}
        illustration={waitingApproveArt}
        title={t('common.info')}
        message={t('family.pendingInfo')}
        primaryLabel={t('common.ok')}
        onPrimary={() => setListModal(null)}
        secondaryLabel={t('family.remind')}
        secondaryVariant="outline"
        onSecondary={() => setListModal(null)}
        onRequestClose={() => setListModal(null)}
      />

      <AppModal
        visible={listModal?.type === 'confirmRemove'}
        variant="confirm"
        title={t('family.removeConfirmTitle')}
        message={
          modalChild
            ? t('family.removeConfirmMessage', { name: modalChild.fullName })
            : ''
        }
        primaryLabel={t('family.remove')}
        primaryLoading={busy}
        onPrimary={() => {
          void confirmRemoveChild();
        }}
        secondaryLabel={t('common.cancel')}
        onSecondary={() => {
          if (!busy) {
            setListModal(null);
          }
        }}
        onRequestClose={() => {
          if (!busy) {
            setListModal(null);
          }
        }}
      />
    </View>
  );
}
