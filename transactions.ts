export function formatAmount(amountInKurus: number) {
  const amount = (Math.abs(amountInKurus) / 100).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = amountInKurus > 0 ? '+' : amountInKurus < 0 ? '-' : '';
  return `${sign}${amount} TL`;
}

export function formatBalance(amount: number) {
  return `${amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

export function formatDay(day: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${day}T12:00:00`));
}

/** Figma: `16.03.2025 - 12:07` */
export function formatDateTime(dayOrIso: string, time?: string) {
  if (dayOrIso.includes('T')) {
    const day = dayOrIso.slice(0, 10);
    const hhmm = dayOrIso.slice(11, 16);
    const [year, month, date] = day.split('-');
    return `${date}.${month}.${year} - ${hhmm}`;
  }
  const [year, month, date] = dayOrIso.split('-');
  const hhmm = time ?? '00:00';
  return `${date}.${month}.${year} - ${hhmm}`;
}
