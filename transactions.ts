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

/** Figma: `16.03.2025 - 12:07` — ISO timestamps use local wall clock. */
export function formatDateTime(dayOrIso: string, time?: string) {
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
