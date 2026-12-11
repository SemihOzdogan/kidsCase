import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import type { NavigationAction } from '@react-navigation/native';
import { useNavigation, usePreventRemove } from '@react-navigation/native';

const EDGE_SWIPE_WIDTH = 28;
const EDGE_SWIPE_DISTANCE = 56;

type UseDiscardGuardOptions = {
  /** Distance from top to keep clear of the header / back button. */
  headerOffset?: number;
};

type UseDiscardGuardResult = {
  discardOpen: boolean;
  confirmDiscard: () => void;
  cancelDiscard: () => void;
  /**
   * Bypass the guard for a successful leave.
   * Pass the navigation call so it runs after the guard unlocks.
   */
  allowLeave: (navigate?: () => void) => void;
  edgeSwipeOverlay: React.ReactNode;
};

export function useDiscardGuard(
  when: boolean,
  options: UseDiscardGuardOptions = {},
): UseDiscardGuardResult {
  const { headerOffset = 0 } = options;
  const navigation = useNavigation();

  const [discardOpen, setDiscardOpen] = useState(false);
  const [leaveToken, setLeaveToken] = useState(0);
  const pendingActionRef = useRef<NavigationAction | null>(null);
  const pendingNavigateRef = useRef<(() => void) | null>(null);
  const lastHandledTokenRef = useRef(0);
  const navigationRef = useRef(navigation);
  navigationRef.current = navigation;

  const leaveArmed = leaveToken > 0;
  const blockLeave = when && !leaveArmed;

  useLayoutEffect(() => {
    navigation.setOptions({ gestureEnabled: !blockLeave });
  }, [navigation, blockLeave]);

  usePreventRemove(blockLeave, ({ data }) => {
    pendingActionRef.current = data.action;
    setDiscardOpen(true);
  });

  const promptDiscard = useCallback(() => {
    if (!blockLeave || discardOpen) {
      return;
    }
    pendingActionRef.current = null;
    setDiscardOpen(true);
  }, [blockLeave, discardOpen]);

  const edgeSwipeResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_evt, gesture) =>
          gesture.dx > 10 && Math.abs(gesture.dy) < 24,
        onPanResponderRelease: (_evt, gesture) => {
          if (gesture.dx >= EDGE_SWIPE_DISTANCE) {
            promptDiscard();
          }
        },
      }),
    [promptDiscard],
  );

  useEffect(() => {
    if (leaveToken === 0 || leaveToken === lastHandledTokenRef.current) {
      return;
    }
    lastHandledTokenRef.current = leaveToken;

    const navigate = pendingNavigateRef.current;
    pendingNavigateRef.current = null;
    if (navigate) {
      navigate();
      return;
    }

    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    if (action) {
      navigationRef.current.dispatch(action);
    } else {
      navigationRef.current.goBack();
    }
  }, [leaveToken]);

  const armLeave = useCallback(() => {
    setLeaveToken(token => token + 1);
  }, []);

  const confirmDiscard = useCallback(() => {
    setDiscardOpen(false);
    armLeave();
  }, [armLeave]);

  const cancelDiscard = useCallback(() => {
    pendingActionRef.current = null;
    setDiscardOpen(false);
  }, []);

  const allowLeave = useCallback(
    (navigate?: () => void) => {
      pendingNavigateRef.current = navigate ?? null;
      armLeave();
    },
    [armLeave],
  );

  const edgeSwipeOverlay = blockLeave ? (
    <View
      style={[styles.zone, { top: headerOffset }]}
      collapsable={false}
      {...edgeSwipeResponder.panHandlers}
    />
  ) : null;

  return {
    discardOpen,
    confirmDiscard,
    cancelDiscard,
    allowLeave,
    edgeSwipeOverlay,
  };
}

const styles = StyleSheet.create({
  zone: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: EDGE_SWIPE_WIDTH,
    zIndex: 50,
  },
});
