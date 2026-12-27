import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SettingsContext } from '../../utils/contextProviders/SettingsContext';
import { renderWithProviders } from '../../utils/testUtils';
import ThemeSettingField from './ThemeSettingField';

describe('ThemeSettingField', () => {
  it.each([
    {
      initial: 'light' as const,
      selected: 'dark' as const,
      label: 'page.settings.option.theme.value.dark',
    },
    {
      initial: 'dark' as const,
      selected: 'light' as const,
      label: 'page.settings.option.theme.value.light',
    },
  ])('updates the theme mode from $initial to $selected', async ({ initial, selected, label }) => {
    const setThemeMode = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(
      <SettingsContext.Provider value={{
        themeMode: initial,
        setThemeMode,
        colorizeNames: true,
        setColorizeNames: vi.fn(),
      }}>
        <ThemeSettingField />
      </SettingsContext.Provider>,
    );

    expect(screen.getByRole('radio', {
      name: `page.settings.option.theme.value.${initial}`,
    })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: label }));

    expect(setThemeMode).toHaveBeenCalledWith(selected);
  });
});
