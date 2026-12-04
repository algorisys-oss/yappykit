/**
 * Money amounts on the money calculators.
 *
 * The maths never cares about currency; only the display does. The currency is
 * guessed once from the browser's language (en-IN reads rupees, en-GB pounds)
 * and the person can change it. Amounts are always formatted by
 * Intl.NumberFormat in the currency's home locale, so rupees group in lakhs and
 * yen show no decimals, whatever the site's language.
 */

export interface Currency {
  code: string;
  name: string;
  /** The locale whose grouping and symbol placement people expect for it. */
  locale: string;
}

export const CURRENCIES: readonly Currency[] = [
  { code: 'USD', name: 'US dollar', locale: 'en-US' },
  { code: 'EUR', name: 'Euro', locale: 'en-IE' },
  { code: 'GBP', name: 'British pound', locale: 'en-GB' },
  { code: 'INR', name: 'Indian rupee', locale: 'en-IN' },
  { code: 'JPY', name: 'Japanese yen', locale: 'en-JP' },
  { code: 'CAD', name: 'Canadian dollar', locale: 'en-CA' },
  { code: 'AUD', name: 'Australian dollar', locale: 'en-AU' },
  { code: 'NZD', name: 'New Zealand dollar', locale: 'en-NZ' },
  { code: 'CHF', name: 'Swiss franc', locale: 'de-CH' },
  { code: 'CNY', name: 'Chinese yuan', locale: 'zh-CN' },
  { code: 'SGD', name: 'Singapore dollar', locale: 'en-SG' },
  { code: 'AED', name: 'UAE dirham', locale: 'en-AE' },
  { code: 'ZAR', name: 'South African rand', locale: 'en-ZA' },
  { code: 'BRL', name: 'Brazilian real', locale: 'pt-BR' },
  { code: 'MXN', name: 'Mexican peso', locale: 'es-MX' },
  { code: 'SEK', name: 'Swedish krona', locale: 'sv-SE' },
  { code: 'KRW', name: 'South Korean won', locale: 'ko-KR' },
];

const BY_REGION: Record<string, string> = {
  US: 'USD', GB: 'GBP', IN: 'INR', JP: 'JPY', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CH: 'CHF',
  CN: 'CNY', SG: 'SGD', AE: 'AED', ZA: 'ZAR', BR: 'BRL', MX: 'MXN', SE: 'SEK', KR: 'KRW',
  DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', IE: 'EUR', PT: 'EUR', BE: 'EUR',
  AT: 'EUR', FI: 'EUR', GR: 'EUR', LU: 'EUR', SK: 'EUR', SI: 'EUR', EE: 'EUR', LV: 'EUR',
  LT: 'EUR', MT: 'EUR', CY: 'EUR', HR: 'EUR',
};

export function currencyForLocale(locale: string): string {
  const region = locale.split(/[-_]/)[1]?.toUpperCase();
  return (region && BY_REGION[region]) || 'USD';
}

export function formatMoney(amount: number, code: string): string {
  const locale = CURRENCIES.find((c) => c.code === code)?.locale ?? 'en-US';
  return new Intl.NumberFormat(locale, { style: 'currency', currency: code }).format(amount);
}
