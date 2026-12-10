import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Platform,
  StatusBar,
  UIManager,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppModal } from '../../components/AppModal';
import { Text } from '../../components/AppText';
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
import { getOnboarding, removeChild, type RegisteredChild } from '../../services';
import {
  selectCanAddMoreChildren,
  selectChildrenRevision,
  useChildrenStore,
} from '../../store';
import { ChildAccordionCard } from './ChildAccordionCard';
import { FamilyListSkeleton } from './FamilyListSkeleton';
import { createStyles } from './styles';

const waitingApproveArt = require('../../assets/images/waitingApprove.png');

const PENDING_STATUS = 'PENDING_APPROVAL';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type Props = NativeStackScreenProps<KidsStackParamList, 'FamilyList'>;
type ListModal =
  | { type: 'pending'; child: RegisteredChild }
  | { type: 'confirmRemove'; child: RegisteredChild }
  | null;

export function FamilyList({ navigation }: Props) {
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
  const [expandedChildId, setExpandedChildId] = useState<string | null>(null);
  const [listModal, setListModal] = useState<ListModal>(null);
  const [addChoiceOpen, setAddChoiceOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useServiceQuery(
    () => getOnboarding(),
    [childrenRevision, i18n.language],
  );

  useEffect(() => {
    if (children.length === 0) {
      navigation.replace('Onboarding');
    }
  }, [children.length, navigation]);

  useFocusEffect(
    useCallback(() => {
      setExpandedChildId(null);
    }, []),
  );

  if (children.length === 0) {
    return (
      <View style={styles.page}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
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
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      if (wasLast) {
        navigation.replace('Onboarding');
      }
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
          disabled={!canAddMore}
          onPress={onPressAddMember}
        />
      </SafeAreaView>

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
