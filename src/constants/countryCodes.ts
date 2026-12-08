export type CountryDialCode = {
  id: string;
  name: string;
  flag: string;
  dialCode: string;
  /** Local national number length (without country code). */
  nationalLength: number;
  /** Use Turkish (xxx) xxx xx xx mask. */
  useTrMask?: boolean;
};

export const COUNTRY_DIAL_CODES: CountryDialCode[] = [
  {
    id: 'TR',
    name: 'Türkiye',
    flag: '🇹🇷',
    dialCode: '+90',
    nationalLength: 10,
    useTrMask: true,
  },
  {
    id: 'DE',
    name: 'Almanya',
    flag: '🇩🇪',
    dialCode: '+49',
    nationalLength: 11,
  },
  {
    id: 'GB',
    name: 'Birleşik Krallık',
    flag: '🇬🇧',
    dialCode: '+44',
    nationalLength: 10,
  },
  {
    id: 'US',
    name: 'ABD',
    flag: '🇺🇸',
    dialCode: '+1',
    nationalLength: 10,
  },
  {
    id: 'NL',
    name: 'Hollanda',
    flag: '🇳🇱',
    dialCode: '+31',
    nationalLength: 9,
  },
  {
    id: 'FR',
    name: 'Fransa',
    flag: '🇫🇷',
    dialCode: '+33',
    nationalLength: 9,
  },
  {
    id: 'AZ',
    name: 'Azerbaycan',
    flag: '🇦🇿',
    dialCode: '+994',
    nationalLength: 9,
  },
  {
    id: 'SA',
    name: 'Suudi Arabistan',
    flag: '🇸🇦',
    dialCode: '+966',
    nationalLength: 9,
  },
];

export const DEFAULT_COUNTRY =
  COUNTRY_DIAL_CODES.find(item => item.id === 'TR') ?? COUNTRY_DIAL_CODES[0];
