import React, { useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, View } from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { resolveFilterLabel } from '../../content/resolve';
import { useAppTheme } from '../../hooks/useAppTheme';
import { getDatePickerLocale, getLocaleTag } from '../../i18n/format';
import { Text } from '../AppText';
import { Icon } from '../Icon';
import { createStyles } from './styles';

export type TransactionFiltersValue = {
  kind: string;
  startDay: string;
  endDay: string;
};

type PickerField = 'kind' | 'start' | 'end';

type Props = {
  value: TransactionFiltersValue;
  onChange: (next: TransactionFiltersValue) => void;
  kindOptions?: string[];
  availableDays?: string[];
};

const CHEVRON = '#B0B6C3';
const DEFAULT_KINDS = [
  'ALL',
  'BANK_TOPUP',
  'CARD_TOPUP',
  'CREDIT_TOPUP',
  'BANK_WITHDRAW',
];
const ALL_KIND = 'ALL';

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

function formatFilterDay(day: string) {
  const [year, month, date] = day.split('-');
  return `${date}.${month}.${year}`;
}

function toIsoDay(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDay(day: string, fallback: Date) {
  if (!ISO_DAY.test(day)) {
    return fallback;
  }
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function normalizeKindLabel(value: string) {
  return value
    .trim()
    .toLocaleLowerCase(getLocaleTag())
    .replace(/\s+/g, ' ');
}

function resolveKindOption(draft: string, kindOptions: string[]) {
  const normalized = normalizeKindLabel(String(draft ?? ''));
  if (!normalized) {
    return ALL_KIND;
  }
  return (
    kindOptions.find(option => normalizeKindLabel(option) === normalized) ??
    ALL_KIND
  );
}

export function isIsoDay(value: string) {
  return ISO_DAY.test(value);
}

export function TransactionFilters({
  value,
  onChange,
  kindOptions = DEFAULT_KINDS,
}: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [picker, setPicker] = useState<PickerField | null>(null);
  const [kindDraft, setKindDraft] = useState(ALL_KIND);
  const [dayDraft, setDayDraft] = useState('');
  const kindDraftRef = useRef(ALL_KIND);
  const dayDraftRef = useRef('');
  const pickerRef = useRef<PickerField | null>(null);
  const placeholders = {
    kind: t('transaction.type'),
    start: t('transaction.startDate'),
    end: t('transaction.endDate'),
  };

  const today = toIsoDay(new Date());

  function openPicker(field: PickerField) {
    pickerRef.current = field;
    if (field === 'kind') {
      const next = value.kind || ALL_KIND;
      kindDraftRef.current = next;
      setKindDraft(next);
    } else if (field === 'start') {
      const next = (isIsoDay(value.startDay) && value.startDay) || today;
      dayDraftRef.current = next;
      setDayDraft(next);
    } else {
      const next = (isIsoDay(value.endDay) && value.endDay) || today;
      dayDraftRef.current = next;
      setDayDraft(next);
    }
    setPicker(field);
  }

  function closePicker() {
    pickerRef.current = null;
    setPicker(null);
  }

  function clearDateField(field: 'start' | 'end') {
    if (field === 'start') {
      onChange({ ...value, startDay: '' });
    } else {
      onChange({ ...value, endDay: '' });
    }
  }

  function clearCurrentDate() {
    const field = pickerRef.current;
    if (field === 'start' || field === 'end') {
      clearDateField(field);
    }
    closePicker();
  }

  function apply() {
    const field = pickerRef.current;
    if (field === 'kind') {
      onChange({
        ...value,
        kind: resolveKindOption(kindDraftRef.current, kindOptions),
      });
    } else if (field === 'start') {
      const selected = isIsoDay(dayDraftRef.current)
        ? dayDraftRef.current
        : '';
      if (!selected) {
        closePicker();
        return;
      }
      const next = { ...value, startDay: selected };
      if (next.endDay && selected > next.endDay) {
        next.endDay = '';
      }
      onChange(next);
    } else if (field === 'end') {
      const selected = isIsoDay(dayDraftRef.current)
        ? dayDraftRef.current
        : '';
      if (!selected) {
        closePicker();
        return;
      }
      const next = { ...value, endDay: selected };
      if (next.startDay && selected < next.startDay) {
        next.startDay = '';
      }
      onChange(next);
    }
    closePicker();
  }

  function onDateChange(_event: DateTimePickerEvent, selected?: Date) {
    if (!selected || !pickerRef.current || pickerRef.current === 'kind') {
      return;
    }

    const day = toIsoDay(selected);

    if (Platform.OS === 'android') {
      if (_event.type === 'dismissed') {
        closePicker();
        return;
      }
      if (_event.type !== 'set') {
        return;
      }
      if (pickerRef.current === 'start') {
        const next = { ...value, startDay: day };
        if (next.endDay && day > next.endDay) {
          next.endDay = '';
        }
        onChange(next);
      } else if (pickerRef.current === 'end') {
        const next = { ...value, endDay: day };
        if (next.startDay && day < next.startDay) {
          next.startDay = '';
        }
        onChange(next);
      }
      closePicker();
      return;
    }

    dayDraftRef.current = day;
    setDayDraft(day);
  }

  const kindEmpty = !value.kind || value.kind === ALL_KIND;
  const startFilled = isIsoDay(value.startDay);
  const endFilled = isIsoDay(value.endDay);
  const kindValue = kindEmpty
    ? placeholders.kind
    : resolveFilterLabel(value.kind, t);
  const startValue = startFilled
    ? formatFilterDay(value.startDay)
    : placeholders.start;
  const endValue = endFilled
    ? formatFilterDay(value.endDay)
    : placeholders.end;

  const showIosSheet = picker !== null && Platform.OS === 'ios';
  const showAndroidDate =
    Platform.OS === 'android' && (picker === 'start' || picker === 'end');
  const showAndroidKind = Platform.OS === 'android' && picker === 'kind';

  return (
    <>
      <View style={styles.filters}>
        <View style={styles.fieldWrap}>
          {!kindEmpty ? (
            <Text style={styles.floatingLabel}>{placeholders.kind}</Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={placeholders.kind}
            onPress={() => openPicker('kind')}
            style={styles.field}
          >
            <Text
              style={[styles.fieldText, kindEmpty && styles.fieldPlaceholder]}
              numberOfLines={1}
            >
              {kindValue}
            </Text>
            {kindEmpty ? (
              <Icon name="keyboard-arrow-down" size={22} color={CHEVRON} />
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('transaction.resetType')}
                hitSlop={8}
                onPress={event => {
                  event.stopPropagation?.();
                  onChange({ ...value, kind: ALL_KIND });
                }}
              >
                <Icon name="close" size={18} color={CHEVRON} />
              </Pressable>
            )}
          </Pressable>
        </View>

        <View style={styles.fieldRow}>
          <View style={[styles.fieldWrap, styles.fieldWrapHalf]}>
            {startFilled ? (
              <Text style={styles.floatingLabel}>{placeholders.start}</Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={placeholders.start}
              onPress={() => openPicker('start')}
              style={styles.field}
            >
              <Text
                style={[
                  styles.fieldText,
                  !startFilled && styles.fieldPlaceholder,
                ]}
                numberOfLines={1}
              >
                {startValue}
              </Text>
              {startFilled ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('transaction.resetStart')}
                  hitSlop={8}
                  onPress={event => {
                    event.stopPropagation?.();
                    clearDateField('start');
                  }}
                >
                  <Icon name="close" size={18} color={CHEVRON} />
                </Pressable>
              ) : (
                <Icon name="keyboard-arrow-down" size={22} color={CHEVRON} />
              )}
            </Pressable>
          </View>

          <View style={[styles.fieldWrap, styles.fieldWrapHalf]}>
            {endFilled ? (
              <Text style={styles.floatingLabel}>{placeholders.end}</Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={placeholders.end}
              onPress={() => openPicker('end')}
              style={styles.field}
            >
              <Text
                style={[
                  styles.fieldText,
                  !endFilled && styles.fieldPlaceholder,
                ]}
                numberOfLines={1}
              >
                {endValue}
              </Text>
              {endFilled ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('transaction.resetEnd')}
                  hitSlop={8}
                  onPress={event => {
                    event.stopPropagation?.();
                    clearDateField('end');
                  }}
                >
                  <Icon name="close" size={18} color={CHEVRON} />
                </Pressable>
              ) : (
                <Icon name="keyboard-arrow-down" size={22} color={CHEVRON} />
              )}
            </Pressable>
          </View>
        </View>
      </View>

      {showAndroidDate ? (
        <DateTimePicker
          value={parseIsoDay(dayDraft, new Date())}
          mode="date"
          display="default"
          locale={getDatePickerLocale()}
          onChange={onDateChange}
          minimumDate={
            picker === 'end' && isIsoDay(value.startDay)
              ? parseIsoDay(value.startDay, new Date())
              : undefined
          }
          maximumDate={
            picker === 'start' && isIsoDay(value.endDay)
              ? parseIsoDay(value.endDay, new Date())
              : undefined
          }
        />
      ) : null}

      {showAndroidKind ? (
        <Modal
          transparent
          visible
          animationType="fade"
          onRequestClose={closePicker}
        >
          <View style={styles.androidBackdrop}>
            <Pressable style={styles.androidDismiss} onPress={closePicker} />
            <View style={styles.androidSheet}>
              <Picker
                selectedValue={kindDraft}
                onValueChange={itemValue => {
                  const next = String(itemValue);
                  kindDraftRef.current = next;
                  setKindDraft(next);
                }}
                style={{ color: colors.textPrimary }}
                dropdownIconColor={colors.textPrimary}
              >
                {kindOptions.map(option => (
                  <Picker.Item
                    key={option}
                    label={resolveFilterLabel(option, t)}
                    value={option}
                  />
                ))}
              </Picker>
              <Pressable
                accessibilityRole="button"
                style={styles.androidDone}
                onPress={apply}
              >
                <Text style={styles.doneText}>{t('common.ok')}</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
      ) : null}

      <Modal
        transparent
        visible={showIosSheet}
        animationType="slide"
        onRequestClose={closePicker}
      >
        <View style={styles.iosBackdrop}>
          <Pressable style={styles.iosDismiss} onPress={closePicker} />
          <View
            style={[
              styles.iosSheet,
              { paddingBottom: Math.max(insets.bottom, 8) },
            ]}
          >
            <View style={styles.iosToolbar}>
              {picker === 'start' || picker === 'end' ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('transaction.resetDate')}
                  onPress={clearCurrentDate}
                  style={styles.clearButton}
                  hitSlop={8}
                >
                  <Text style={styles.clearText}>{t('common.clear')}</Text>
                </Pressable>
              ) : (
                <View style={styles.toolbarSpacer} />
              )}
              <View style={styles.toolbarSpacer} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.ok')}
                onPress={apply}
                style={styles.doneButton}
                hitSlop={8}
              >
                <Text style={styles.doneText}>{t('common.ok')}</Text>
              </Pressable>
            </View>

            {picker === 'kind' ? (
              <Picker
                selectedValue={kindDraft}
                onValueChange={itemValue => {
                  const next = String(itemValue);
                  kindDraftRef.current = next;
                  setKindDraft(next);
                }}
                style={styles.iosPicker}
                itemStyle={{ color: colors.textPrimary }}
              >
                {kindOptions.map(option => (
                  <Picker.Item
                    key={option}
                    label={resolveFilterLabel(option, t)}
                    value={option}
                  />
                ))}
              </Picker>
            ) : (
              <DateTimePicker
                value={parseIsoDay(dayDraft, new Date())}
                mode="date"
                display="spinner"
                locale={getDatePickerLocale()}
                themeVariant={isDark ? 'dark' : 'light'}
                onChange={onDateChange}
                style={styles.iosPicker}
                minimumDate={
                  picker === 'end' && isIsoDay(value.startDay)
                    ? parseIsoDay(value.startDay, new Date())
                    : undefined
                }
                maximumDate={
                  picker === 'start' && isIsoDay(value.endDay)
                    ? parseIsoDay(value.endDay, new Date())
                    : undefined
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

export function matchesTransactionFilters(
  item: {
    day: string;
    amountInKurus?: number;
    amount?: number;
    type?: string;
    status?: string;
    category?: string;
    icon?: string;
  },
  filters: TransactionFiltersValue,
): boolean {
  const startDay = isIsoDay(filters.startDay) ? filters.startDay : '';
  const endDay = isIsoDay(filters.endDay) ? filters.endDay : '';

  if (startDay && item.day < startDay) {
    return false;
  }
  if (endDay && item.day > endDay) {
    return false;
  }

  const kindRaw = (filters.kind ?? '').trim();
  if (!kindRaw || kindRaw === ALL_KIND || kindRaw === 'Tümü') {
    return true;
  }

  const categoryCode = String(
    (item as { categoryCode?: string }).categoryCode ?? '',
  ).toUpperCase();
  const kindCode = kindRaw.toUpperCase();
  const icon = normalizeKindLabel(item.icon ?? '');
  const status = normalizeKindLabel(item.status ?? '');
  const amount =
    item.amountInKurus ??
    (item.amount != null ? Math.round(item.amount * 100) : 0);

  if (
    kindCode === 'BANK_TOPUP' ||
    kindCode === 'CARD_TOPUP' ||
    kindCode === 'CREDIT_TOPUP' ||
    kindCode === 'BANK_WITHDRAW' ||
    kindCode === 'CARD_SPEND' ||
    kindCode === 'OUTGOING' ||
    kindCode === 'INCOMING' ||
    kindCode === 'FAST_OUT'
  ) {
    return categoryCode === kindCode;
  }

  if (kindCode === 'INCOME') {
    return amount > 0 || item.type === 'INCOME' || icon === 'incoming';
  }

  if (kindCode === 'EXPENSE') {
    return amount < 0 || item.type === 'EXPENSE' || icon === 'outgoing';
  }

  if (kindCode === 'PENDING_APPROVAL') {
    return (
      status === 'pending_approval' ||
      status === 'pending' ||
      item.type === 'PENDING_APPROVAL' ||
      item.status === 'PENDING_APPROVAL'
    );
  }

  // Legacy localized label fallback during migration
  const category = normalizeKindLabel(item.category ?? '');
  const kind = normalizeKindLabel(kindRaw);
  if (category && category === kind) {
    return true;
  }
  if (category.length >= 3 && kind.length >= 3) {
    return category.includes(kind) || kind.includes(category);
  }

  return false;
}
