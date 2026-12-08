const MAX_DIGITS = 12;

export function moneyDigitsFromDisplay(value: string): string {
  return value.replace(/\D/g, '').slice(0, MAX_DIGITS);
}

function stripLeadingZeros(digits: string): string {
  return digits.replace(/^0+(?=\d)/, '');
}

export function formatMoneyDigits(digits: string): string {
  const normalized = stripLeadingZeros(digits.replace(/\D/g, '').slice(0, MAX_DIGITS));
  const kurus = Number.parseInt(normalized || '0', 10);
  const amount = kurus / 100;
  return `${amount.toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} TL`;
}

export function formatMoneyInput(value: string): string {
  return formatMoneyDigits(moneyDigitsFromDisplay(value));
}

export function applyMoneyInputChange(
  previousFormatted: string,
  nextRaw: string,
): string {
  const prevDigits = moneyDigitsFromDisplay(previousFormatted);
  const nextDigits = moneyDigitsFromDisplay(nextRaw);

  if (nextDigits.length < prevDigits.length) {
    return formatMoneyDigits(nextDigits);
  }

  if (
    nextRaw.length < previousFormatted.length &&
    nextDigits.length >= prevDigits.length
  ) {
    return formatMoneyDigits(prevDigits.slice(0, -1));
  }

  return formatMoneyDigits(nextDigits);
}

export function parseMoneyToAmount(value: string): number {
  const digits = stripLeadingZeros(moneyDigitsFromDisplay(value));
  return Number.parseInt(digits || '0', 10) / 100;
}

export const DEFAULT_MONTHLY_LIMIT = formatMoneyDigits('100000000');
