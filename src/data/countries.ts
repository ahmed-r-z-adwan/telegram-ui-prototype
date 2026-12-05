export interface Country {
  code: string;
  name: string;
  flag: string;
  dialCode: string;
  /** Allowed number of national digits (without the dialing code). */
  minDigits: number;
  maxDigits: number;
  /** Fictional example shown as a hint. */
  example: string;
}

export const COUNTRIES: Country[] = [
  { code: 'US', name: 'United States', flag: '🇺🇸', dialCode: '+1', minDigits: 10, maxDigits: 10, example: '202 555 0123' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', dialCode: '+44', minDigits: 10, maxDigits: 10, example: '7700 900123' },
  { code: 'PS', name: 'Palestine', flag: '🇵🇸', dialCode: '+970', minDigits: 9, maxDigits: 9, example: '59 555 0123' },
  { code: 'JO', name: 'Jordan', flag: '🇯🇴', dialCode: '+962', minDigits: 9, maxDigits: 9, example: '79 555 0123' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', dialCode: '+20', minDigits: 10, maxDigits: 10, example: '100 555 0123' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dialCode: '+966', minDigits: 9, maxDigits: 9, example: '50 555 0123' },
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', dialCode: '+971', minDigits: 9, maxDigits: 9, example: '50 555 0123' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', dialCode: '+90', minDigits: 10, maxDigits: 10, example: '532 555 0123' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', dialCode: '+49', minDigits: 10, maxDigits: 11, example: '1512 5550123' },
  { code: 'FR', name: 'France', flag: '🇫🇷', dialCode: '+33', minDigits: 9, maxDigits: 9, example: '6 12 55 01 23' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', dialCode: '+34', minDigits: 9, maxDigits: 9, example: '600 555 012' },
  { code: 'IN', name: 'India', flag: '🇮🇳', dialCode: '+91', minDigits: 10, maxDigits: 10, example: '98765 50123' },
];

export const DEFAULT_COUNTRY = COUNTRIES[0];
