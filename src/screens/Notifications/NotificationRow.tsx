import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '../../../transactions';
import { Text } from '../../components/AppText';
import { Icon } from '../../components/Icon';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { NotificationItem } from '../../services/types';
import { createStyles } from './styles';

const ACTION_WIDTH = 84;

type Props = {
  item: NotificationItem;
  openId: string | null;
  onOpenChange: (id: string | null) => void;
  onDelete: (id: string) => void;
};

/**
 * Swipe left only reveals Sil. Delete happens when the button is pressed.
 */
export function NotificationRow({
  item,
  openId,
  onOpenChange,
  onDelete,
}: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const translateX = useRef(new Animated.Value(0)).current;
  const startX = useRef(0);
  const unread = !item.read;
  const isOpen = openId === item.id;

  useEffect(() => {
    const toValue = isOpen ? -ACTION_WIDTH : 0;
    Animated.spring(translateX, {
      toValue,
      useNativeDriver: true,
      bounciness: 0,
      speed: 22,
    }).start();
    startX.current = toValue;
  }, [isOpen, translateX]);

  function snapTo(toValue: number) {
    Animated.spring(translateX, {
      toValue,
      useNativeDriver: true,
      bounciness: 0,
      speed: 22,
    }).start();
    startX.current = toValue;
  }

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dx) > 6 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.1,
        onPanResponderGrant: () => {
          translateX.stopAnimation(value => {
            startX.current = value;
          });
        },
        onPanResponderMove: (_, gesture) => {
          const next = Math.min(
            0,
            Math.max(startX.current + gesture.dx, -ACTION_WIDTH),
          );
          translateX.setValue(next);
        },
        onPanResponderRelease: (_, gesture) => {
          const projected = startX.current + gesture.dx;
          const shouldOpen =
            projected < -ACTION_WIDTH * 0.4 || gesture.vx < -0.45;
          if (shouldOpen) {
            onOpenChange(item.id);
            snapTo(-ACTION_WIDTH);
          } else {
            onOpenChange(null);
            snapTo(0);
          }
        },
        onPanResponderTerminate: () => {
          onOpenChange(isOpen ? item.id : null);
          snapTo(isOpen ? -ACTION_WIDTH : 0);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.id, isOpen],
  );

  return (
    <View style={styles.swipeWrap}>
      <View style={styles.deleteRail} pointerEvents="box-none">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('notifications.deleteA11y')}
          onPress={() => {
            onOpenChange(null);
            onDelete(item.id);
          }}
          style={styles.deleteAction}
        >
          <Icon name="delete-outline" size={22} color={colors.onInk} />
          <Text style={styles.deleteLabel}>{t('common.delete')}</Text>
        </Pressable>
      </View>

      <Animated.View
        style={{ transform: [{ translateX }] }}
        {...panResponder.panHandlers}
      >
        <Pressable
          onPress={() => {
            if (isOpen) {
              onOpenChange(null);
            }
          }}
          style={[styles.row, unread ? styles.rowUnread : styles.rowRead]}
          accessibilityState={{ selected: unread }}
          accessibilityHint={t('notifications.swipeHint')}
        >
          <View style={styles.rowTop}>
            <View
              style={[
                styles.statusDot,
                unread ? styles.statusDotUnread : styles.statusDotRead,
              ]}
            />
            <Text
              style={[styles.title, unread && styles.titleUnread]}
              numberOfLines={2}
            >
              {item.title}
            </Text>
            <Text style={[styles.badge, unread && styles.badgeUnread]}>
              {unread ? t('notifications.unread') : t('notifications.read')}
            </Text>
          </View>
          <Text style={[styles.bodyText, unread && styles.bodyTextUnread]}>
            {item.body}
          </Text>
          {item.createdAt || item.formattedDate ? (
            <Text style={styles.time}>
              {item.createdAt
                ? formatDateTime(item.createdAt)
                : item.formattedDate}
            </Text>
          ) : null}
        </Pressable>
      </Animated.View>
    </View>
  );
}
