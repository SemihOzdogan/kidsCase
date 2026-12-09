import i18n, { getAppLanguage, getLocaleTag } from './index';

export { getLocaleTag };

export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
): string {
  return value.toLocaleString(getLocaleTag(), options);
}

export function formatMoneyAmount(
  value: number,
  options?: {
    absolute?: boolean;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
  },
): string {
  const amount = options?.absolute ? Math.abs(value) : value;
  const formatted = formatNumber(amount, {
    minimumFractionDigits: options?.minimumFractionDigits ?? 2,
    maximumFractionDigits: options?.maximumFractionDigits ?? 2,
  });
  return `${formatted} ${i18n.t('common.currency')}`;
}

export function formatSignedMoney(amountInKurus: number): string {
  const amount = formatNumber(Math.abs(amountInKurus) / 100, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amountInKurus > 0 ? '+' : amountInKurus < 0 ? '-' : '';
  return `${sign}${amount} ${i18n.t('common.currency')}`;
}

export function formatDayLabel(day: string): string {
  return new Intl.DateTimeFormat(getLocaleTag(), {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${day}T12:00:00`));
}

/** Prefer fixed `dd.MM.yyyy - HH:mm` so banking receipts stay consistent. */
export function formatDateTime(dayOrIso: string, time?: string): string {
  if (dayOrIso.includes('T')) {
    const d = new Date(dayOrIso);
    if (!Number.isNaN(d.getTime())) {
      const date = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${date}.${month}.${year} - ${hours}:${minutes}`;
    }
  }
  const [year, month, date] = dayOrIso.split('-');
  const hhmm = time ?? '00:00';
  return `${date}.${month}.${year} - ${hhmm}`;
}

export function getDatePickerLocale(): string {
  return getLocaleTag(getAppLanguage());
}
