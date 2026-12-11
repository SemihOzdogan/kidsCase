import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Text } from '@/shared/components/AppText';
import { Icon, type IconName } from '@/shared/components/Icon';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { createStyles } from './styles';
import type { AppModalVariant, AppModalProps } from './types';
export type { AppModalVariant, AppModalProps } from './types';

export function AppModal({
  visible,
  title,
  message,
  errorCode,
  variant = 'none',
  illustration,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
  secondaryVariant = 'text',
  primaryDisabled = false,
  secondaryDisabled = false,
  primaryLoading = false,
  secondaryLoading = false,
  onRequestClose,
  wide = false,
  children,
}: AppModalProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const variantIcon: Record<
    Exclude<AppModalVariant, 'none'>,
    { name: IconName; wrap: object; color: string }
  > = {
    success: {
      name: 'check',
      wrap: styles.successIcon,
      color: colors.darkGreen,
    },
    error: {
      name: 'priority-high',
      wrap: styles.errorIcon,
      color: colors.danger,
    },
    confirm: {
      name: 'info-outline',
      wrap: styles.confirmIcon,
      color: colors.textPrimary,
    },
  };

  const icon =
    illustration || variant === 'none' ? null : variantIcon[variant];
  const actionsLocked =
    primaryDisabled ||
    secondaryDisabled ||
    primaryLoading ||
    secondaryLoading;

  const padTop = Math.max(insets.top, 24);
  const padBottom = Math.max(insets.bottom, 24);
  const maxCardHeight = Math.max(
    240,
    windowHeight - padTop - padBottom - 16,
  );

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={
        actionsLocked
          ? undefined
          : onRequestClose ?? onSecondary ?? onPrimary
      }
      statusBarTranslucent
    >
      <View
        style={[
          styles.backdrop,
          wide && styles.backdropWide,
          { paddingTop: padTop, paddingBottom: padBottom },
        ]}
        pointerEvents="auto"
      >
        <Pressable style={styles.backdropDismiss} disabled={actionsLocked} />
        <View
          style={[
            styles.card,
            wide && styles.cardWide,
            { maxHeight: maxCardHeight },
          ]}
          accessibilityViewIsModal
        >
          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.cardBody}
          >
            {illustration ? (
              <Image
                source={illustration}
                style={styles.illustration}
                resizeMode="contain"
                accessibilityIgnoresInvertColors
              />
            ) : null}

            {icon ? (
              <View style={[styles.icon, icon.wrap]}>
                <Icon name={icon.name} size={28} color={icon.color} />
              </View>
            ) : null}

            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>

            {message ? <Text style={styles.message}>{message}</Text> : null}
            {errorCode ? (
              <Text style={styles.errorCode}>{errorCode}</Text>
            ) : null}
            {children}

            <View style={styles.actions}>
              <PrimaryButton
                label={primaryLabel}
                disabled={primaryDisabled || secondaryLoading}
                loading={primaryLoading}
                onPress={onPrimary}
              />
              {secondaryLabel ? (
                secondaryVariant === 'outline' ? (
                  <PrimaryButton
                    label={secondaryLabel}
                    variant="outline"
                    disabled={secondaryDisabled || primaryLoading}
                    loading={secondaryLoading}
                    onPress={onSecondary}
                  />
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{
                      disabled: secondaryDisabled || primaryLoading,
                      busy: secondaryLoading,
                    }}
                    disabled={
                      secondaryDisabled || primaryLoading || secondaryLoading
                    }
                    onPress={onSecondary}
                    style={styles.secondary}
                  >
                    {secondaryLoading ? (
                      <ActivityIndicator color={colors.textPrimary} />
                    ) : (
                      <Text style={styles.secondaryText}>{secondaryLabel}</Text>
                    )}
                  </Pressable>
                )
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
