import { createI18n } from 'vue-i18n';
import {
  en as vuetifyEn,
  es as vuetifyEs,
  fr as vuetifyFr,
  ja as vuetifyJa,
  no as vuetifyNo,
  pt as vuetifyPt,
  zhHans as vuetifyZhHans,
} from 'vuetify/locale';

import en from './locales/en.json';
import esES from './locales/es-ES.json';
import frFR from './locales/fr-FR.json';
import jaJP from './locales/ja-JP.json';
import noNO from './locales/no-NO.json';
import ptBR from './locales/pt-BR.json';
import zhCN from './locales/zh-CN.json';

export const FALLBACK_LOCALE = 'en';

// The tags are BCP 47 so `Intl` accepts them. BlueOS stores locales with underscores, which `Intl`
// rejects, so its ids are translated rather than used directly.
export const LOCALES = [
  { id: 'en', name: 'English' },
  { id: 'pt-BR', name: 'Português', blueosId: 'pt_BR' },
  { id: 'es-ES', name: 'Español', blueosId: 'es_ES' },
  { id: 'fr-FR', name: 'Français', blueosId: 'fr_FR' },
  { id: 'ja-JP', name: '日本語', blueosId: 'ja_JP' },
  { id: 'no-NO', name: 'Norsk', blueosId: 'no_NO' },
  { id: 'zh-CN', name: '中文', blueosId: 'zh_CN' },
] as const satisfies readonly { id: string; name: string; blueosId?: string }[];

export type LocaleDefinition = (typeof LOCALES)[number];
export type LocaleId = LocaleDefinition['id'];

// A catalog is a tree of message dictionaries with strings at the leaves, which is what the JSON
// catalogs hold and what vue-i18n stores per locale.
export type MessageCatalog = { [key: string]: string | MessageCatalog };

// Vuetify reads its own strings through the adapter, so they are nested under the `$vuetify` prefix
// it looks for. Each locale carries the full English set underneath, which is what makes a
// half-translated catalog fall back per key instead of per language.
function withVuetify(overrides: MessageCatalog, vuetifyMessages: MessageCatalog): MessageCatalog {
  return { $vuetify: { ...vuetifyEn, ...vuetifyMessages }, ...overrides };
}

const messages: Record<LocaleId, MessageCatalog> = {
  en: withVuetify(en, {}),
  'pt-BR': withVuetify(ptBR, vuetifyPt),
  'es-ES': withVuetify(esES, vuetifyEs),
  'fr-FR': withVuetify(frFR, vuetifyFr),
  'ja-JP': withVuetify(jaJP, vuetifyJa),
  'no-NO': withVuetify(noNO, vuetifyNo),
  'zh-CN': withVuetify(zhCN, vuetifyZhHans),
};

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: FALLBACK_LOCALE,
  fallbackLocale: FALLBACK_LOCALE,
  messages,
  // A missing key shows up while developing instead of silently reading as English
  missingWarn: import.meta.env.DEV,
  fallbackWarn: import.meta.env.DEV,
});

// Matches a locale reported by a peer (BlueOS sends `pt_BR`, browsers may send `pt-br`) to one of
// ours, falling back to the base language before giving up on English.
export function matchLocale(value: unknown): LocaleId | null {
  if (typeof value !== 'string' || value === '') {
    return null;
  }
  const canonical = value.replace('_', '-').toLowerCase();
  const exact = LOCALES.find((locale) => locale.id.toLowerCase() === canonical);
  if (exact !== undefined) {
    return exact.id;
  }
  const base = canonical.split('-')[0];
  if (base === FALLBACK_LOCALE) {
    return FALLBACK_LOCALE;
  }
  return LOCALES.find((locale) => locale.id.toLowerCase().split('-')[0] === base)?.id ?? null;
}

export function applyLocale(id: string): LocaleId {
  // A locale the app does not ship reads as English rather than leaving the interface unlocalized
  const locale = LOCALES.find((candidate) => candidate.id === id)?.id ?? FALLBACK_LOCALE;
  // The Vuetify locale adapter reads the global locale, so this switches both in one step
  i18n.global.locale.value = locale;
  document.documentElement.lang = locale;
  return locale;
}
