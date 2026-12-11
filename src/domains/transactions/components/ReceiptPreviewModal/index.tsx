import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import {
  buildReceiptHtml,
  createReceiptPdf,
  shareReceiptPdf,
} from '@/domains/transactions/utils/receiptPdf';
import { Text } from '@/shared/components/AppText';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import { createStyles } from './styles';
import type { PdfState, ReceiptPreviewModalProps } from './types';
export type { ReceiptPreviewModalProps } from './types';

export function ReceiptPreviewModal({
  visible,
  item,
  onClose,
  onShared,
}: ReceiptPreviewModalProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [pdf, setPdf] = useState<PdfState | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [sharing, setSharing] = useState(false);

  const html = useMemo(
    () => (item ? buildReceiptHtml(item) : ''),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item, i18n.language],
  );
  const sheetChrome =
    18 + 28 + 12 + 52 + 44 + 12 + Math.max(insets.bottom, 16);
  const previewHeight = Math.min(
    height * 0.58,
    520,
    Math.max(160, height - sheetChrome - insets.top),
  );

  useEffect(() => {
    if (!visible || !item) {
      setPdf(null);
      setPdfLoading(false);
      setSharing(false);
      return;
    }

    let cancelled = false;

    async function preparePdf() {
      setPdfLoading(true);
      setPdf(null);
      try {
        const result = await createReceiptPdf(item!);
        if (!cancelled) {
          setPdf(result);
        }
      } catch {
        if (!cancelled) {
          setPdf(null);
        }
      } finally {
        if (!cancelled) {
          setPdfLoading(false);
        }
      }
    }

    preparePdf().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [visible, item]);

  const handleShare = useCallback(async () => {
    if (!item) {
      return;
    }

    setSharing(true);
    try {
      let current = pdf;
      if (!current) {
        current = await createReceiptPdf(item);
        setPdf(current);
      }
      const shared = await shareReceiptPdf(current.filePath, current.fileName);
      if (shared) {
        onClose();
        onShared?.();
      }
    } catch {
      Alert.alert(t('receipt.title'), t('receipt.shareError'));
    } finally {
      setSharing(false);
    }
  }, [item, pdf, onClose, onShared, t]);

  const busy = sharing || pdfLoading;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={busy ? undefined : onClose}
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <Pressable
          style={styles.backdropDismiss}
          disabled={busy}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={t('common.close')}
        />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
          accessibilityViewIsModal
        >
          <Text accessibilityRole="header" style={styles.title}>
            {t('receipt.title')}
          </Text>

          <View style={[styles.previewShell, { height: previewHeight }]}>
            {html ? (
              <WebView
                originWhitelist={['*']}
                source={{ html }}
                style={styles.webview}
                scrollEnabled
                showsVerticalScrollIndicator={false}
                setSupportMultipleWindows={false}
                javaScriptEnabled={false}
                scalesPageToFit
              />
            ) : (
              <View style={styles.loadingBox}>
                <ActivityIndicator color={colors.textPrimary} />
              </View>
            )}
          </View>

          <View style={styles.actions}>
            <PrimaryButton
              label={t('receipt.sharePdf')}
              onPress={() => {
                handleShare().catch(() => {});
              }}
              loading={busy}
              disabled={!item}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              onPress={onClose}
              style={styles.closeButton}
            >
              <Text style={styles.closeLabel}>{t('common.close')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
