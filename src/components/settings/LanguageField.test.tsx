import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../../utils/testUtils';

const { changeLanguage, i18nState } = vi.hoisted(() => ({
  changeLanguage: vi.fn(),
  i18nState: { resolvedLanguage: 'en' },
}));
const originalLanguage = Object.getOwnPropertyDescriptor(navigator, 'language');

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      resolvedLanguage: i18nState.resolvedLanguage,
      changeLanguage,
    },
  }),
}));

const loadLanguageField = async (language: string) => {
  Object.defineProperty(navigator, 'language', {
    configurable: true,
    value: language,
  });
  vi.resetModules();

  return (await import('./LanguageField')).default;
};

describe('LanguageField', () => {
  beforeEach(() => {
    changeLanguage.mockReset();
    i18nState.resolvedLanguage = 'en';
  });

  afterEach(() => {
    if (originalLanguage) {
      Object.defineProperty(navigator, 'language', originalLanguage);
    } else {
      Reflect.deleteProperty(navigator, 'language');
    }
    vi.resetModules();
  });

  it.each([
    { browserLanguage: 'en-US', expected: ['en', 'de'] },
    { browserLanguage: 'de-DE', expected: ['de', 'en'] },
    { browserLanguage: 'fr-FR', expected: ['en', 'de'] },
  ])('sorts options for browser language $browserLanguage', async ({
    browserLanguage,
    expected,
  }) => {
    const LanguageField = await loadLanguageField(browserLanguage);

    renderWithProviders(<LanguageField />);

    const options = screen.getAllByRole('radio');
    expect(options.map(option => option.getAttribute('value'))).toEqual(expected);
  });

  it.each([
    {
      browserLanguage: 'en-US',
      resolvedLanguage: 'en',
      label: 'Deutsch',
      expected: 'de',
    },
    {
      browserLanguage: 'de-DE',
      resolvedLanguage: 'de',
      label: 'English',
      expected: 'en',
    },
  ])('changes to $expected when browser language is $browserLanguage', async ({
    browserLanguage,
    resolvedLanguage,
    label,
    expected,
  }) => {
    i18nState.resolvedLanguage = resolvedLanguage;
    const LanguageField = await loadLanguageField(browserLanguage);
    const user = userEvent.setup();

    renderWithProviders(<LanguageField />);
    await user.click(screen.getByRole('radio', { name: label }));

    expect(changeLanguage).toHaveBeenCalledWith(expected);
  });
});
