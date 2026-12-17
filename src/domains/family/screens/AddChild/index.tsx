import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { Formik } from 'formik';
import { useTranslation } from 'react-i18next';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Text, TextInput } from '@/shared/components/AppText';
import { AppModal } from '@/shared/components/AppModal';
import { Icon } from '@/shared/components/Icon';
import { KeyboardDoneAccessory } from '@/shared/components/KeyboardDoneAccessory';
import { PrimaryButton } from '@/shared/components/PrimaryButton';
import {
  HEADER_BAR_HEIGHT,
  OVERLAY_HEADER_PROPS,
  ScreenHeader,
} from '@/shared/components/ScreenHeader';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useDiscardGuard } from '@/shared/hooks/useDiscardGuard';
import { useKeyboardBottom } from '@/shared/hooks/useKeyboardBottom';
import {
  COUNTRY_DIAL_CODES,
  DEFAULT_COUNTRY,
  type CountryDialCode,
} from '@/shared/constants/countryCodes';
import {
  registerChild,
  verifyFamilyMember,
  type CandidateChild,
} from '@/shared/services';
import { createStyles } from './styles';
import {
  ADD_CHILD_INITIAL_VALUES,
  createAddChildSchema,
  type AddChildFormValues,
} from './validation';
import type { AddChildScreenProps, FocusField, SuccessDestination, AddChildModal } from './types';

const addChildSuccessArt = require('@/shared/assets/images/addChildSuccess.png');
const addChildErrorArt = require('@/shared/assets/images/addChildError.png');

function formatTrGsmDisplay(digits: string): string {
  const d = digits.slice(0, 10);
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 8);
  const p4 = d.slice(8, 10);

  if (d.length === 0) {
    return '';
  }
  if (d.length <= 3) {
    return `(${p1}`;
  }
  if (d.length <= 6) {
    return `(${p1}) ${p2}`;
  }
  if (d.length <= 8) {
    return `(${p1}) ${p2} ${p3}`;
  }
  return `(${p1}) ${p2} ${p3} ${p4}`;
}

function DirtyProbe({
  dirty,
  onDirtyChange,
}: {
  dirty: boolean;
  onDirtyChange: (dirty: boolean) => void;
}) {
  useEffect(() => {
    onDirtyChange(dirty);
  }, [dirty, onDirtyChange]);
  return null;
}

export function AddChild({ navigation }: AddChildScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const headerOffset = insets.top + HEADER_BAR_HEIGHT;
  const { keyboardOpen, bottomOffset } = useKeyboardBottom();
  const [country, setCountry] = useState<CountryDialCode>(DEFAULT_COUNTRY);
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const [focus, setFocus] = useState<FocusField>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successLoading, setSuccessLoading] = useState<
    SuccessDestination | null
  >(null);
  const [lastSubmitValues, setLastSubmitValues] =
    useState<AddChildFormValues | null>(null);
  const [result, setResult] = useState<
    CandidateChild | AddChildModal | null
  >(null);
  const [formDirty, setFormDirty] = useState(false);

  const validationSchema = useMemo(
    () =>
      createAddChildSchema({
        nationalLength: country.nationalLength,
        useTrMask: country.useTrMask,
        t,
      }),
    [country.nationalLength, country.useTrMask, t],
  );

  const phonePlaceholder = t('addChild.phonePlaceholder');
  const notFoundModal = useMemo<AddChildModal>(
    () => ({
      type: 'ERROR',
      title: t('addChild.errorTitle'),
      message: t('addChild.errorMessage'),
      primaryButtonText: t('addChild.errorPrimary'),
      secondaryButtonText: t('addChild.errorSecondary'),
    }),
    [t],
  );

  const modal = (() => {
    if (!result) {
      return null;
    }
    if ('verificationScenario' in result) {
      if (result.verificationScenario === 'SUCCESS') {
        return {
          type: 'SUCCESS' as const,
          title: t('addChild.successTitle'),
          message: t('addChild.successMessage'),
          primaryButtonText: t('addChild.successPrimary'),
          secondaryButtonText: t('addChild.successSecondary'),
        };
      }
      return notFoundModal;
    }
    return result;
  })();
  const isSuccess = modal?.type === 'SUCCESS';
  const isRetryPrimary = modal?.primaryButtonText === t('addChild.errorPrimary');
  const actionsBusy = submitting || successLoading !== null;
  const {
    discardOpen,
    confirmDiscard,
    cancelDiscard,
    allowLeave,
    edgeSwipeOverlay,
  } = useDiscardGuard(formDirty && !actionsBusy, { headerOffset });

  async function verifyAndShowResult(values: AddChildFormValues) {
    const matched = await verifyFamilyMember({
      gsm: values.gsm,
      tckn: values.tckn,
    });
    setResult(matched ?? notFoundModal);
  }

  async function submitForm(values: AddChildFormValues) {
    if (submitting) {
      return;
    }
    setLastSubmitValues(values);
    setSubmitting(true);
    try {
      await verifyAndShowResult(values);
    } finally {
      setSubmitting(false);
    }
  }

  async function retryVerify() {
    if (!lastSubmitValues || submitting) {
      return;
    }
    setResult(null);
    setSubmitting(true);
    try {
      await verifyAndShowResult(lastSubmitValues);
    } finally {
      setSubmitting(false);
    }
  }

  async function finishSuccess(destination: SuccessDestination) {
    if (!result || !('id' in result) || actionsBusy) {
      return;
    }
    setSuccessLoading(destination);
    try {
      if (result.verificationScenario === 'SUCCESS') {
        await registerChild(result.id);
      }
      setResult(null);
      allowLeave(() => {
        if (destination === 'Home') {
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs', params: { screen: 'Home' } }],
          });
          return;
        }
        // Drop AddChild (and any prior onboarding) so FamilyList back goes to Home.
        navigation.reset({
          index: 1,
          routes: [
            { name: 'MainTabs', params: { screen: 'Home' } },
            { name: 'FamilyList' },
          ],
        });
      });
    } finally {
      setSuccessLoading(null);
    }
  }

  function onPrimary() {
    if (modal?.type === 'SUCCESS') {
      finishSuccess('FamilyList');
      return;
    }
    if (isRetryPrimary) {
      retryVerify();
      return;
    }
    setResult(null);
  }

  function onSecondary() {
    if (actionsBusy) {
      return;
    }
    if (
      result &&
      'verificationScenario' in result &&
      result.verificationScenario === 'SUCCESS'
    ) {
      finishSuccess('Home');
      return;
    }
    setResult(null);
  }

  return (
    <Formik
      initialValues={ADD_CHILD_INITIAL_VALUES}
      validationSchema={validationSchema}
      validateOnBlur
      validateOnChange
      validateOnMount
      onSubmit={values => {
        submitForm(values);
      }}
    >
      {({
        values,
        errors,
        touched,
        isValid,
        handleSubmit,
        setFieldValue,
        setFieldTouched,
        setValues,
      }) => {
        const gsmDisplay = country.useTrMask
          ? formatTrGsmDisplay(values.gsm)
          : values.gsm;
        const formHasChanges =
          values.gsm.length > 0 ||
          values.tckn.length > 0 ||
          country.id !== DEFAULT_COUNTRY.id;
        const showGsmError = Boolean(
          errors.gsm && (touched.gsm || values.gsm.length > 0),
        );
        const showTcknError = Boolean(
          errors.tckn && (touched.tckn || values.tckn.length > 0),
        );
        function selectCountry(next: CountryDialCode) {
          setCountry(next);
          setValues({
            ...values,
            gsm: '',
          });
          setFieldTouched('gsm', false);
          setCountryPickerOpen(false);
        }

        function onGsmChange(value: string) {
          const digits = value
            .replace(/\D/g, '')
            .slice(0, country.nationalLength);
          setFieldValue('gsm', digits, true);
          setFieldTouched('gsm', true, false);
        }

        function onTcknChange(value: string) {
          const digits = value.replace(/\D/g, '').slice(0, 11);
          setFieldValue('tckn', digits, true);
          setFieldTouched('tckn', true, false);
        }

        return (
          <View style={styles.page}>
            <DirtyProbe dirty={formHasChanges} onDirtyChange={setFormDirty} />
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
            <KeyboardAvoidingView
              style={styles.flex}
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
              <ScrollView
                style={styles.content}
                contentContainerStyle={[
                  styles.contentInner,
                  {
                    paddingTop: headerOffset + 20,
                    paddingBottom: keyboardOpen
                      ? Math.max(bottomOffset, 0) + 56
                      : 24,
                  },
                ]}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.fieldGroup}>
                  <View>
                    <View style={styles.gsmRow}>
                      <View style={styles.countryWrap}>
                        <Text
                          style={[
                            styles.floatingLabel,
                            showGsmError && styles.floatingLabelError,
                          ]}
                        >
                          {t('addChild.gsmLabel')}
                        </Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={t('addChild.countryCodeA11y', {
                            code: country.dialCode,
                          })}
                          onPress={() => {
                            Keyboard.dismiss();
                            setCountryPickerOpen(true);
                          }}
                          style={[
                            styles.outlined,
                            showGsmError && styles.outlinedError,
                          ]}
                        >
                          <View style={styles.countryInner}>
                            <Text style={styles.flag}>{country.flag}</Text>
                            <Text style={styles.countryCode}>
                              {country.dialCode}
                            </Text>
                            <Icon
                              name="expand-more"
                              size={16}
                              color={colors.muted}
                            />
                          </View>
                        </Pressable>
                      </View>

                      <View style={styles.phoneWrap}>
                        <View
                          style={[
                            styles.outlined,
                            focus === 'phone' &&
                              !showGsmError &&
                              styles.outlinedFocused,
                            showGsmError && styles.outlinedError,
                          ]}
                        >
                          <TextInput
                            value={gsmDisplay}
                            onChangeText={onGsmChange}
                            onFocus={() => setFocus('phone')}
                            onBlur={() => {
                              setFocus(null);
                              setFieldTouched('gsm', true, true);
                            }}
                            placeholder={phonePlaceholder}
                            placeholderTextColor={colors.mutedSoft}
                            keyboardType="number-pad"
                            style={styles.input}
                            accessibilityLabel={t('addChild.gsmA11y')}
                          />
                        </View>
                      </View>
                    </View>
                    {showGsmError ? (
                      <Text style={styles.fieldError}>{errors.gsm}</Text>
                    ) : null}
                  </View>

                  <View>
                    <View
                      style={[
                        styles.outlined,
                        focus === 'tckn' &&
                          !showTcknError &&
                          styles.outlinedFocused,
                        showTcknError && styles.outlinedError,
                      ]}
                    >
                      <TextInput
                        value={values.tckn}
                        onChangeText={onTcknChange}
                        onFocus={() => setFocus('tckn')}
                        onBlur={() => {
                          setFocus(null);
                          setFieldTouched('tckn', true, true);
                        }}
                        placeholder={t('addChild.tcknPlaceholder')}
                        placeholderTextColor={colors.mutedSoft}
                        keyboardType="number-pad"
                        style={styles.input}
                        accessibilityLabel={t('addChild.tcknA11y')}
                        maxLength={11}
                      />
                    </View>
                    {showTcknError ? (
                      <Text style={styles.fieldError}>{errors.tckn}</Text>
                    ) : null}
                  </View>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>

            <ScreenHeader
              title={t('addChild.title')}
              onBack={() => navigation.goBack()}
              {...OVERLAY_HEADER_PROPS}
            />

            {!keyboardOpen ? (
              <SafeAreaView edges={['bottom']} style={styles.footer}>
                <PrimaryButton
                  label={t('addChild.sendInvite')}
                  disabled={!isValid}
                  loading={submitting}
                  onPress={() => {
                    Keyboard.dismiss();
                    if (!isValid || submitting || result !== null) {
                      return;
                    }
                    handleSubmit();
                  }}
                />
              </SafeAreaView>
            ) : null}

            <KeyboardDoneAccessory />

            <Modal
              transparent
              visible={countryPickerOpen}
              animationType="slide"
              onRequestClose={() => setCountryPickerOpen(false)}
            >
              <View style={styles.pickerBackdrop}>
                <Pressable
                  style={StyleSheet.absoluteFill}
                  onPress={() => setCountryPickerOpen(false)}
                />
                <View
                  style={[
                    styles.pickerSheet,
                    { paddingBottom: Math.max(insets.bottom, 8) },
                  ]}
                >
                  <Text style={styles.pickerTitle}>
                    {t('addChild.countryCode')}
                  </Text>
                  <FlatList
                    style={styles.pickerList}
                    data={COUNTRY_DIAL_CODES}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => {
                      const active = item.id === country.id;
                      return (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityState={{ selected: active }}
                          onPress={() => selectCountry(item)}
                          style={[
                            styles.pickerRow,
                            active && styles.pickerRowActive,
                          ]}
                        >
                          <Text style={styles.flag}>{item.flag}</Text>
                          <Text style={styles.pickerName}>
                            {t(`countries.${item.id}`, {
                              defaultValue: item.name,
                            })}
                          </Text>
                          <Text style={styles.pickerDial}>{item.dialCode}</Text>
                        </Pressable>
                      );
                    }}
                  />
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setCountryPickerOpen(false)}
                    style={styles.pickerCancel}
                  >
                    <Text style={styles.pickerCancelText}>
                      {t('common.cancel')}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Modal>

            <AppModal
              visible={result !== null && modal != null}
              variant="none"
              illustration={
                isSuccess ? addChildSuccessArt : addChildErrorArt
              }
              title={modal?.title ?? ''}
              message={modal?.message}
              primaryLabel={modal?.primaryButtonText ?? t('common.ok')}
              primaryDisabled={actionsBusy}
              secondaryDisabled={actionsBusy}
              primaryLoading={successLoading === 'FamilyList'}
              secondaryLoading={false}
              onPrimary={onPrimary}
              secondaryLabel={modal?.secondaryButtonText}
              secondaryVariant="outline"
              onSecondary={onSecondary}
              onRequestClose={() => {
                if (actionsBusy) {
                  return;
                }
                if (isSuccess) {
                  onPrimary();
                  return;
                }
                onSecondary();
              }}
            />

            <AppModal
              visible={discardOpen}
              variant="confirm"
              title={t('addChild.discardTitle')}
              message={t('addChild.discardMessage')}
              primaryLabel={t('addChild.discardConfirm')}
              onPrimary={confirmDiscard}
              secondaryLabel={t('common.cancel')}
              onSecondary={cancelDiscard}
              onRequestClose={cancelDiscard}
            />

            {edgeSwipeOverlay}
          </View>
        );
      }}
    </Formik>
  );
}
