import translationDE from '../locales/de/translation.yml';
import translationEN from '../locales/en/translation.yml';
import i18n from './i18n';

// Flattens a nested translation tree into sorted dotted key paths, so the
// en/de comparison yields a readable diff.
const flattenKeys = (tree: Record<string, unknown>): string[] => {
  const paths: string[] = [];
  const walk = (node: Record<string, unknown>, prefix: string) => {
    for (const [key, value] of Object.entries(node)) {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof value === 'object' && value !== null) {
        walk(value as Record<string, unknown>, path);
      } else {
        paths.push(path);
      }
    }
  };
  walk(tree, '');
  return paths.sort();
};

// Plural suffix keys (_one, _other, _few, _many, _zero, _two) are resolved by
// i18next per language's plural rules, and count-style keys (like logs_count)
// follow the same per-locale convention. Such keys may legitimately differ
// between languages — a missing one simply falls back to the fallbackLng —
// so they are excluded from the strict parity comparison.
const isSuffixKey = (path: string) => /_(one|other|few|many|zero|two|count)$/.test(path);

const comparableKeys = (tree: Record<string, unknown>) =>
  flattenKeys(tree).filter((path) => !isSuffixKey(path));

describe('i18n config', () => {
  it('initializes and serves both locales', async () => {
    expect(i18n.isInitialized).toBe(true);
    await i18n.changeLanguage('en');
    expect(i18n.t('common.loading')).toBe('Loading…');
    await i18n.changeLanguage('de');
    expect(i18n.t('common.loading')).toBe('Lädt…');
  });
});

describe('plural and count keys', () => {
  // heading exists in both locales as an _one/_other pair; i18next picks the
  // form per language's plural rules when count is passed.
  it('resolves plural suffixes per language', async () => {
    await i18n.changeLanguage('de');
    expect(i18n.t('page.landing.has_logs.heading', { count: 1 })).toBe('Du hast Chat Logs von einem Charakter');
    expect(i18n.t('page.landing.has_logs.heading', { count: 3 })).toBe('Du hast Chat Logs von 3 Charakteren');

    await i18n.changeLanguage('en');
    expect(i18n.t('page.landing.has_logs.heading', { count: 1 })).toBe('You have chat logs of one character');
    expect(i18n.t('page.landing.has_logs.heading', { count: 3 })).toBe('You have chat logs of 3 characters');
  });

  // logs_count lives under different paths per locale (de: page.landing,
  // en: page.character); a missing path resolves via the fallbackLng.
  it('interpolates count-style keys and falls back across locales', async () => {
    await i18n.changeLanguage('de');
    expect(i18n.t('page.landing.logs_count', { count: 5 })).toBe('5 Logs');
    expect(i18n.t('page.character.logs_count', { count: 5 })).toBe('5 Logs'); // en fallback

    await i18n.changeLanguage('en');
    expect(i18n.t('page.character.logs_count', { count: 5 })).toBe('5 Logs');
  });

  // results_one only exists in en: en resolves it for count 1, while de
  // falls back to the shared base key — both stay sensible despite the drift.
  it('resolves the en-only results_one suffix, de uses the base key', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('component.search.results', { count: 1, suffix: '' })).toBe('<strong>1</strong> Result');

    await i18n.changeLanguage('de');
    expect(i18n.t('component.search.results', { count: 1, suffix: '' })).toBe('<strong>1</strong> Treffer');
  });
});

describe('locale parity', () => {
  it('en and de define the same key set, ignoring plural/count suffix keys', () => {
    expect(comparableKeys(translationDE)).toEqual(comparableKeys(translationEN));
  });
});
