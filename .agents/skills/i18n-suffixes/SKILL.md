---
name: i18n-suffixes
description: >
  Use when working with i18next plural or count-based translation keys: passing
  count/ordinal to t(), editing src/locales/*.yml files, or touching
  src/config/i18n.test.ts. Lists the plural suffixes i18next resolves and this
  project's conventions for them.
---

# i18next plural suffixes

Verified against i18next 27.2.10 in `node_modules/i18next/i18next.js`
(`PluralResolver.getSuffix`, the `translate` lookup, `isZeroCount`).

## When suffixes apply

- Plural handling kicks in only when `count` is passed as a number or bigint
  to `t()` — a string count does not trigger suffix lookup.
- `FormattedTrans`/`<Trans values={...} />` interpolates only; it never does
  plural lookup. Keys used that way (e.g. `component.search.results`) cannot
  have working `_one`/`_zero` variants — check the call site before adding one.

## Supported suffixes

Suffixes are `_<category>` (separator `_`) taken from `Intl.PluralRules`
(CLDR). Up to six cardinal categories exist; which ones a language uses
depends on its plural rules:

- en / de: `_one`, `_other`
- ru: `_one`, `_few`, `_many`, `_other`
- ar: all six — `_zero`, `_one`, `_two`, `_few`, `_many`, `_other`
- Ordinal plurals (`t(key, { count, ordinal: true })`): `_ordinal_<category>`
  (en ordinal categories: one, two, few, other).

### The `_zero` special case

i18next looks up `_zero` whenever `count === 0` (or `0n`) — in every language,
even en/de whose plural rules have no zero category. So `results_zero`-style
keys DO resolve for `t('key', { count: 0 })` in all locales.

## Lookup order

For each language in the resolve hierarchy (current language, then
`fallbackLng` = `en` in this app): `_zero` (only when count is 0) → the
selected plural suffix → the base `<key>` → `_other` (only when the selected
suffix differs). If nothing matches, the raw key string is returned.

## Project conventions

- Locale files: `src/locales/en/translation.yml`, `src/locales/de/translation.yml`.
- Suffix keys MAY differ between locales (per-language plural categories;
  missing ones fall back to en). The parity test `src/config/i18n.test.ts`
  excludes keys ending in `_one|_other|_few|_many|_zero|_two|_count` from the
  strict key-set comparison, but verifies per-language resolution.
- `_count` (e.g. `logs_count`) is a project naming convention, not an i18next
  mechanism — such keys just receive `{{count}}` interpolation.
- When adding a plural key: add the base key plus the suffixes both locales
  need, then run `bunx vitest run src/config/i18n.test.ts`.
