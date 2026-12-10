import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StatusBar,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppModal } from '../../components/AppModal';
import { Text } from '../../components/AppText';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { KidsStackParamList } from '../../navigation/types';
import { artificialDelay } from '../../services';
import type { NotificationItem } from '../../services/types';
import {
  selectNotifications,
  sortNotificationsByDate,
  useNotificationsStore,
} from '../../store';
import { NotificationRow } from './NotificationRow';
import { NotificationsSkeleton } from './NotificationsSkeleton';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Notifications'>;

const PAGE_SIZE = 12;

export function Notifications({ navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const notifications = useNotificationsStore(selectNotifications);
  const list = useMemo(
    () => sortNotificationsByDate(notifications),
    [notifications],
  );
  const markAllRead = useNotificationsStore(s => s.markAllRead);
  const deleteNotification = useNotificationsStore(s => s.deleteNotification);
  const clearAll = useNotificationsStore(s => s.clearAll);

  const [openId, setOpenId] = useState<string | null>(null);
  const [clearAllVisible, setClearAllVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [booting, setBooting] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const loadingMoreRef = useRef(false);

  const visibleList = useMemo(
    () => list.slice(0, visibleCount),
    [list, visibleCount],
  );
  const hasMore = visibleCount < list.length;

  useEffect(() => {
    let cancelled = false;
    void artificialDelay().then(() => {
      if (!cancelled) {
        setBooting(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        markAllRead();
      };
    }, [markAllRead]),
  );

  const handleDelete = useCallback(
    (id: string) => {
      setOpenId(current => (current === id ? null : current));
      deleteNotification(id);
    },
    [deleteNotification],
  );

  const confirmClearAll = useCallback(() => {
    setClearAllVisible(false);
    setOpenId(null);
    setVisibleCount(PAGE_SIZE);
    clearAll();
  }, [clearAll]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setOpenId(null);
    try {
      await artificialDelay();
      setVisibleCount(PAGE_SIZE);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (
      booting ||
      refreshing ||
      loadingMoreRef.current ||
      visibleCount >= list.length
    ) {
      return;
    }
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      await artificialDelay();
      setVisibleCount(current => Math.min(current + PAGE_SIZE, list.length));
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [booting, refreshing, visibleCount, list.length]);

  return (
    <View style={styles.page}>
      <View style={styles.body}>
        <NotificationsHeader
          onBack={() => navigation.goBack()}
          onClearAll={
            !booting && list.length > 0
              ? () => setClearAllVisible(true)
              : undefined
          }
        />
        {booting ? (
          <NotificationsSkeleton />
        ) : (
          <FlatList
            style={styles.list}
            data={visibleList}
            keyExtractor={(item: NotificationItem) => item.id}
            extraData={openId}
            contentContainerStyle={[
              styles.content,
              visibleList.length === 0 && styles.emptyContent,
            ]}
            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={() => setOpenId(null)}
            onEndReached={() => {
              void loadMore();
            }}
            onEndReachedThreshold={0.35}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  void onRefresh();
                }}
                tintColor={colors.textPrimary}
                colors={[colors.textPrimary]}
              />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyText}>{t('notifications.empty')}</Text>
              </View>
            }
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator color={colors.textPrimary} />
                </View>
              ) : hasMore ? (
                <View style={styles.footerSpacer} />
              ) : null
            }
            renderItem={({ item }) => (
              <NotificationRow
                item={item}
                openId={openId}
                onOpenChange={setOpenId}
                onDelete={handleDelete}
              />
            )}
          />
        )}
      </View>

      <AppModal
        visible={clearAllVisible}
        variant="confirm"
        title={t('notifications.clearConfirmTitle')}
        message={t('notifications.clearConfirmMessage')}
        primaryLabel={t('common.delete')}
        onPrimary={confirmClearAll}
        secondaryLabel={t('common.cancel')}
        onSecondary={() => setClearAllVisible(false)}
        onRequestClose={() => setClearAllVisible(false)}
      />
    </View>
  );
}

function NotificationsHeader({
  onBack,
  onClearAll,
}: {
  onBack: () => void;
  onClearAll?: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          hitSlop={12}
          onPress={onBack}
          style={styles.backButton}
        >
          <Image
            source={require('../../assets/icons/back.png')}
            style={styles.backIcon}
            resizeMode="contain"
            tintColor={colors.onInk}
          />
        </Pressable>
        <Text style={styles.heading}>{t('notifications.title')}</Text>
        {onClearAll ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('notifications.clearAll')}
            hitSlop={8}
            onPress={onClearAll}
            style={styles.clearAllButton}
          >
            <Text style={styles.clearAllText}>{t('notifications.clearAll')}</Text>
          </Pressable>
        ) : (
          <View style={styles.headerSide} />
        )}
      </View>
    </SafeAreaView>
  );
}
