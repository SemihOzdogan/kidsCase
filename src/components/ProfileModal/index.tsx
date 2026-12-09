import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Pressable,
  Switch,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../hooks/useAppTheme';
import { copyText } from '../../utils/clipboard';
import { Text } from '../AppText';
import { PrimaryButton } from '../PrimaryButton';
import { createStyles } from './styles';

type ProfileRow = {
  id: string;
  label: string;
  value: string;
  copyValue?: string;
  onShare?: () => void;
};

type Props = {
  visible: boolean;
  initials: string;
  fullName: string;
  contractActive: boolean;
  balanceLabel?: string;
  balanceValue: string;
  rows: ProfileRow[];
  onClose: () => void;
};

const COPY_FEEDBACK_MS = 1400;
const DISMISS_DISTANCE = 90;
const DISMISS_VELOCITY = 0.85;
const SHEET_OFFSCREEN = 720;
const OPEN_MS = 320;
const CLOSE_MS = 240;

export function ProfileModal({
  visible,
  initials,
  fullName,
  contractActive,
  balanceLabel = 'Toplam Bakiye',
  balanceValue,
  rows,
  onClose,
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, setMode } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [presented, setPresented] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyResetRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragY = useRef(new Animated.Value(SHEET_OFFSCREEN)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    return () => {
      if (copyResetRef.current) {
        clearTimeout(copyResetRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (visible) {
      closingRef.current = false;
      setCopiedId(null);
      setPresented(true);
      dragY.stopAnimation();
      backdrop.stopAnimation();
      dragY.setValue(SHEET_OFFSCREEN);
      backdrop.setValue(0);

      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.timing(dragY, {
            toValue: 0,
            duration: OPEN_MS,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.timing(backdrop, {
            toValue: 1,
            duration: OPEN_MS,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]).start();
      });
      return;
    }

    if (presented) {
      animateClosed(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function animateClosed(notifyParent: boolean) {
    if (closingRef.current) {
      return;
    }
    closingRef.current = true;
    Animated.parallel([
      Animated.timing(dragY, {
        toValue: SHEET_OFFSCREEN,
        duration: CLOSE_MS,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(backdrop, {
        toValue: 0,
        duration: CLOSE_MS,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished) {
        closingRef.current = false;
        return;
      }
      setPresented(false);
      dragY.setValue(SHEET_OFFSCREEN);
      backdrop.setValue(0);
      closingRef.current = false;
      if (notifyParent) {
        onCloseRef.current();
      }
    });
  }

  function snapClosed() {
    animateClosed(true);
  }

  function snapOpen() {
    Animated.spring(dragY, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 18,
    }).start();
  }

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dy > 2 || Math.abs(gesture.vy) > 0.05,
        onMoveShouldSetPanResponderCapture: (_evt, gesture) => gesture.dy > 2,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          dragY.stopAnimation();
        },
        onPanResponderMove: (_evt, gesture) => {
          dragY.setValue(Math.max(0, gesture.dy));
        },
        onPanResponderRelease: (_evt, gesture) => {
          const shouldClose =
            gesture.dy > DISMISS_DISTANCE || gesture.vy > DISMISS_VELOCITY;
          if (shouldClose) {
            snapClosed();
            return;
          }
          snapOpen();
        },
        onPanResponderTerminate: () => {
          snapOpen();
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dragY],
  );

  async function handleCopy(row: ProfileRow) {
    const value = row.copyValue ?? row.value;
    if (!value || value === '—') {
      return;
    }
    const ok = await copyText(value);
    if (!ok) {
      return;
    }
    setCopiedId(row.id);
    if (copyResetRef.current) {
      clearTimeout(copyResetRef.current);
    }
    copyResetRef.current = setTimeout(() => {
      setCopiedId(null);
      copyResetRef.current = null;
    }, COPY_FEEDBACK_MS);
  }

  const dragFade = dragY.interpolate({
    inputRange: [0, 320],
    outputRange: [1, 0.25],
    extrapolate: 'clamp',
  });

  const backdropOpacity = Animated.multiply(backdrop, dragFade);

  return (
    <Modal
      transparent
      visible={presented}
      animationType="none"
      onRequestClose={snapClosed}
      statusBarTranslucent
    >
      <View style={styles.root} pointerEvents="box-none">
        <Animated.View
          pointerEvents="auto"
          style={[styles.backdrop, { opacity: backdropOpacity }]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kapat"
            onPress={snapClosed}
            style={styles.backdropHit}
          />
        </Animated.View>

        <Animated.View
          style={[styles.sheet, { transform: [{ translateY: dragY }] }]}
        >
          <View style={styles.hero} {...panResponder.panHandlers}>
            <View style={styles.handleHit}>
              <View style={styles.handle} />
            </View>
            <View style={styles.avatarRing} pointerEvents="none">
              <View style={styles.avatar}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            </View>
            <Text style={styles.name} pointerEvents="none">
              {fullName}
            </Text>
            <View
              pointerEvents="none"
              style={[
                styles.badge,
                contractActive ? styles.badgeActive : styles.badgeInactive,
              ]}
            >
              <View
                style={[
                  styles.badgeDot,
                  contractActive
                    ? styles.badgeDotActive
                    : styles.badgeDotInactive,
                ]}
              />
              <Text
                style={[
                  styles.badgeText,
                  contractActive
                    ? styles.badgeTextActive
                    : styles.badgeTextInactive,
                ]}
              >
                {contractActive ? 'Aktif sözleşme' : 'Pasif sözleşme'}
              </Text>
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.balanceCard}>
              <Text style={styles.balanceLabel}>{balanceLabel}</Text>
              <Text style={styles.balanceValue}>{balanceValue}</Text>
            </View>

            <View style={styles.panel}>
              {rows.map(row => {
                const canCopy = Boolean(row.copyValue ?? row.value);
                const canShare = Boolean(row.onShare);
                const copied = copiedId === row.id;

                return (
                  <View key={row.id} style={[styles.row, styles.rowDivider]}>
                    <View style={styles.rowCopy}>
                      <Text style={styles.rowLabel}>{row.label}</Text>
                      <Text style={styles.rowValue} numberOfLines={2}>
                        {row.value}
                      </Text>
                    </View>
                    {canShare ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`${row.label} paylaş`}
                        onPress={row.onShare}
                        style={styles.shareChip}
                        hitSlop={4}
                      >
                        <Text style={styles.shareChipText}>Paylaş</Text>
                      </Pressable>
                    ) : null}
                    {canCopy ? (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={
                          copied
                            ? `${row.label} kopyalandı`
                            : `${row.label} kopyala`
                        }
                        onPress={() => {
                          handleCopy(row);
                        }}
                        style={styles.copyChip}
                        hitSlop={4}
                      >
                        <Text style={styles.copyChipText}>
                          {copied ? 'Kopyalandı' : 'Kopyala'}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}

              <View style={styles.row}>
                <View style={styles.rowCopy}>
                  <Text style={styles.rowLabel}>Tema</Text>
                  <Text style={styles.rowValue}>
                    {isDark ? 'Koyu' : 'Açık'}
                  </Text>
                </View>
                <Switch
                  accessibilityLabel="Tema"
                  accessibilityState={{ checked: isDark }}
                  value={isDark}
                  onValueChange={value => {
                    setMode(value ? 'dark' : 'light');
                  }}
                  trackColor={{
                    false: colors.border,
                    true: colors.green,
                  }}
                  thumbColor={colors.onInk}
                  ios_backgroundColor={colors.border}
                />
              </View>
            </View>
          </View>

          <View
            style={[
              styles.footer,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
          >
            <PrimaryButton
              label="Kapat"
              variant="outline"
              onPress={snapClosed}
              style={styles.closeButton}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
