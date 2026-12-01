/**
 * Reports translation keys that the source uses but the English catalog lacks, failing the check.
 *
 * Keys absent from the other catalogs are expected: a locale falls back to English per key, so a
 * partially translated catalog is valid. Only English has to be complete, otherwise a key resolves
 * to itself and the interface shows a raw key path.
 */
import { createI18NReport } from 'vue-i18n-extract';
import path from 'node:path';
import process from 'node:process';

const SOURCE_LOCALE = 'en';
const VUE_FILES = './src/**/*.{vue,ts}';
const LANGUAGE_FILES = './src/i18n/locales/*.json';

const report = await createI18NReport({
  vueFiles: VUE_FILES,
  languageFiles: LANGUAGE_FILES,
});

const missingByLocale = new Map<string, string[]>();
for (const entry of report.missingKeys) {
  const language = entry.language;
  const key = entry.path;
  if (language === undefined || key === undefined) continue;
  const keys = missingByLocale.get(language) ?? [];
  keys.push(key);
  missingByLocale.set(language, keys);
}

const englishMissing = report.missingKeys.filter(
  (entry) => entry.language === SOURCE_LOCALE && entry.path !== undefined
);
const sourceRoot = process.cwd();

if (englishMissing.length > 0) {
  console.error(`Missing from ${SOURCE_LOCALE}:`);
  for (const entry of englishMissing) {
    const location =
      entry.file === undefined ? '' : ` (${path.relative(sourceRoot, entry.file)}:${entry.line})`;
    console.error(`  ${entry.path}${location}`);
  }
}

const untranslated = [...missingByLocale.entries()]
  .filter(([locale]) => locale !== SOURCE_LOCALE)
  .map(([locale, keys]) => `${locale}: ${keys.length}`);

if (untranslated.length > 0) {
  console.info(`Awaiting translation: ${untranslated.join(', ')}`);
}

if (report.maybeDynamicKeys.length > 0) {
  console.warn(`Not checked, may be built dynamically: ${report.maybeDynamicKeys.length}`);
}

if (englishMissing.length > 0) {
  process.exit(1);
}

console.info(`${SOURCE_LOCALE} catalog is complete.`);
