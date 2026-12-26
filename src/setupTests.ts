// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';

// The test suite deliberately runs without an initialized i18next instance
// (all assertions rely on raw translation keys). react-i18next warns about
// the missing instance on every useTranslation/Trans usage, so filter exactly
// that known noise; anything else still reaches the console.
const isMissingI18nWarning = (args: unknown[]) =>
  typeof args[0] === 'string' &&
  args[0].startsWith('react-i18next::') &&
  args.some(
    (arg) =>
      typeof arg === 'object' &&
      arg !== null &&
      (arg as { code?: string }).code === 'NO_I18NEXT_INSTANCE',
  );

const consoleWarn = console.warn;
console.warn = (...args: unknown[]) => {
  if (isMissingI18nWarning(args)) return;
  consoleWarn(...args);
};
