export type LangStatus = 'active' | 'coming_soon';

export type LangConfig = {
  code: string;
  flag: string;
  native: string;
  status: LangStatus;
};

export const LANGUAGES_CONFIG: LangConfig[] = [
  { code: 'fr', flag: '🇫🇷', native: 'Français',    status: 'active' },
  { code: 'en', flag: '🇬🇧', native: 'English',      status: 'active' },
  { code: 'es', flag: '🇪🇸', native: 'Español',      status: 'coming_soon' },
  { code: 'de', flag: '🇩🇪', native: 'Deutsch',      status: 'coming_soon' },
  { code: 'it', flag: '🇮🇹', native: 'Italiano',     status: 'coming_soon' },
  { code: 'nl', flag: '🇳🇱', native: 'Nederlands',   status: 'coming_soon' },
  { code: 'pl', flag: '🇵🇱', native: 'Polski',       status: 'coming_soon' },
  { code: 'sv', flag: '🇸🇪', native: 'Svenska',      status: 'coming_soon' },
  { code: 'da', flag: '🇩🇰', native: 'Dansk',        status: 'coming_soon' },
  { code: 'fi', flag: '🇫🇮', native: 'Suomi',        status: 'coming_soon' },
  { code: 'no', flag: '🇳🇴', native: 'Norsk',        status: 'coming_soon' },
  { code: 'cs', flag: '🇨🇿', native: 'Čeština',      status: 'coming_soon' },
  { code: 'hu', flag: '🇭🇺', native: 'Magyar',       status: 'coming_soon' },
  { code: 'ro', flag: '🇷🇴', native: 'Română',       status: 'coming_soon' },
  { code: 'ru', flag: '🇷🇺', native: 'Русский',      status: 'coming_soon' },
];

export const ACTIVE_LANGUAGES = LANGUAGES_CONFIG.filter(l => l.status === 'active');
export const ACTIVE_LANG_CODES = ACTIVE_LANGUAGES.map(l => l.code);
