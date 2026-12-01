import { applyLocale, FALLBACK_LOCALE, matchLocale } from './index';

// The BlueOS services sit on the vehicle's hostname in their own ports, while the frontend is
// served straight from the extension's port, so the interface has to be addressed by hostname.
function blueosUrl(port: number | null, path: string): string | null {
  if (!location.hostname) {
    return null;
  }
  const authority = port === null ? location.hostname : `${location.hostname}:${port}`;
  return `${location.protocol}//${authority}${path}`;
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

// Only the BlueOS interface can be asked for its language; the desktop app and a plain server have
// no one to answer this, so their presence is checked first.
async function isRunningInBlueos(): Promise<boolean> {
  const url = blueosUrl(8081, '/v1.0/version/current');
  if (url === null) {
    return false;
  }
  try {
    return (await fetchWithTimeout(url, 1500)).ok;
  } catch {
    return false;
  }
}

async function readBlueosLanguage(): Promise<unknown> {
  // Bag of holding answers 400 for a path that was never written, which is the case on BlueOS
  // versions that predate the language setting.
  const url = blueosUrl(null, '/bag/v1.0/get/settings/language');
  if (url === null) {
    return null;
  }
  try {
    const response = await fetchWithTimeout(url, 1500);
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

function browserLocale(): string | null {
  return navigator.languages?.[0] ?? navigator.language ?? null;
}

// Applies the browser's preference right away so the first paint is already localized, then defers
// to the vehicle when this build is being served from one. The switch is reactive rather than a
// reload, so a slow answer only ever changes the text on screen.
export async function initLocale(): Promise<void> {
  applyLocale(matchLocale(browserLocale()) ?? FALLBACK_LOCALE);

  if (!(await isRunningInBlueos())) {
    return;
  }

  const locale = matchLocale(await readBlueosLanguage());
  if (locale !== null) {
    applyLocale(locale);
  }
}
