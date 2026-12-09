import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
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
    clearAll();
  }, [clearAll]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await artificialDelay();
    } finally {
      setRefreshing(false);
    }
  }, []);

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
            data={list}
            keyExtractor={(item: NotificationItem) => item.id}
            extraData={openId}
            contentContainerStyle={[
              styles.content,
              list.length === 0 && styles.emptyContent,
            ]}
            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={() => setOpenId(null)}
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
