import { Share } from 'react-native';

export function formatIbanGroups(iban: string) {
  const compact = iban.replace(/\s+/g, '').trim();
  if (!compact) {
    return '';
  }
  return compact.replace(/(.{4})/g, '$1 ').trim();
}

export function buildIbanShareMessage(fullName: string, iban: string) {
  const name = fullName.trim();
  const displayIban = formatIbanGroups(iban);
  if (!name || !displayIban) {
    return '';
  }

  return [
    'Hesap Bilgileri',
    `Ad Soyad: ${name}`,
    `IBAN: ${displayIban}`,
  ].join('\n');
}

export async function shareIbanDetails(fullName: string, iban: string) {
  const message = buildIbanShareMessage(fullName, iban);
  if (!message) {
    return false;
  }

  try {
    const result = await Share.share({ message });
    if (result.action === Share.dismissedAction) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
