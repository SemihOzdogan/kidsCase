import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  type ImageSourcePropType,
  Modal,
  Pressable,
  View,
} from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Text } from '../AppText';
import { Icon, type IconName } from '../Icon';
import { PrimaryButton } from '../PrimaryButton';
import { createStyles } from './styles';

export type AppModalVariant = 'success' | 'error' | 'confirm' | 'none';

export type AppModalProps = {
  visible: boolean;
  title: string;
  message?: string;
  errorCode?: string;
  variant?: AppModalVariant;
  illustration?: ImageSourcePropType;
  primaryLabel: string;
  onPrimary: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  secondaryVariant?: 'text' | 'outline';
  primaryDisabled?: boolean;
  secondaryDisabled?: boolean;
  primaryLoading?: boolean;
  secondaryLoading?: boolean;
  onRequestClose?: () => void;
  /** Slightly wider card (less side inset). */
  wide?: boolean;
  children?: React.ReactNode;
};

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
        style={[styles.backdrop, wide && styles.backdropWide]}
        pointerEvents="auto"
      >
        <Pressable style={styles.backdropDismiss} disabled={actionsLocked} />
        <View
          style={[styles.card, wide && styles.cardWide]}
          accessibilityViewIsModal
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
          {errorCode ? <Text style={styles.errorCode}>{errorCode}</Text> : null}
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
        </View>
      </View>
    </Modal>
  );
}
