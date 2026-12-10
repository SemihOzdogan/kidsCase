import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { EventArg, NavigationAction } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AppModal } from '../../components/AppModal';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { ErrorState } from '../../components/ErrorState';
import { Icon } from '../../components/Icon';
import { PrimaryButton } from '../../components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '../../components/ScreenHeader';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getRemovedChildren, registerChildren } from '../../services';
import { selectChildrenRevision, useChildrenStore } from '../../store';
import { FamilyListSkeleton } from '../FamilyList/FamilyListSkeleton';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'RemovedMembers'>;

export function RemovedMembers({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const allowLeaveRef = useRef(false);
  const pendingLeaveActionRef = useRef<NavigationAction | null>(null);
  const { data, loading, error, reload } = useServiceQuery(
    () => getRemovedChildren(),
    [childrenRevision, i18n.language],
  );

  const hasSelection = selectedIds.length > 0;

  useEffect(() => {
    const unsubscribe = navigation.addListener(
      'beforeRemove',
      (e: EventArg<'beforeRemove', true, { action: NavigationAction }>) => {
        if (allowLeaveRef.current || !hasSelection || submitting) {
          return;
        }
        e.preventDefault();
        pendingLeaveActionRef.current = e.data.action;
        setDiscardOpen(true);
      },
    );
    return unsubscribe;
  }, [navigation, hasSelection, submitting]);

  function toggleSelected(id: string) {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id],
    );
  }

  function confirmDiscard() {
    const action = pendingLeaveActionRef.current;
    pendingLeaveActionRef.current = null;
    setDiscardOpen(false);
    allowLeaveRef.current = true;
    if (action) {
      navigation.dispatch(action);
    } else {
      navigation.goBack();
    }
  }

  function cancelDiscard() {
    pendingLeaveActionRef.current = null;
    setDiscardOpen(false);
  }

  async function onConfirmAdd() {
    if (selectedIds.length === 0 || submitting) {
      return;
    }
    setSubmitting(true);
    try {
      const registered = await registerChildren(selectedIds);
      if (registered.length > 0) {
        allowLeaveRef.current = true;
        navigation.navigate('FamilyList');
      }
    } finally {
      setSubmitting(false);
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

  const selectedCount = selectedIds.length;

  return (
    <View style={styles.page}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <FlatList
        style={styles.listView}
        data={data}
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
                <Text style={styles.name} numberOfLines={1}>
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
          disabled={selectedCount === 0 || data.length === 0}
          loading={submitting}
          onPress={() => {
            void onConfirmAdd();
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
    </View>
  );
}
