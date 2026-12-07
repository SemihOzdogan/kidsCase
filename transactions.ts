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
