import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SettingsContext } from '../../utils/contextProviders/SettingsContext';
import { renderWithProviders } from '../../utils/testUtils';
import ColorizeNamesField from './ColorizeNamesField';

describe('ColorizeNamesField', () => {
  it.each([
    { initial: true, selectedLabel: 'common.no', expected: false },
    { initial: false, selectedLabel: 'common.yes', expected: true },
  ])('updates colorize names from $initial to $expected', async ({
    initial,
    selectedLabel,
    expected,
  }) => {
    const setColorizeNames = vi.fn();
    const user = userEvent.setup();

    renderWithProviders(
      <SettingsContext.Provider value={{
        themeMode: 'light',
        setThemeMode: vi.fn(),
        colorizeNames: initial,
        setColorizeNames,
      }}>
        <ColorizeNamesField />
      </SettingsContext.Provider>,
    );

    expect(screen.getByRole('radio', {
      name: initial ? 'common.yes' : 'common.no',
    })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: selectedLabel }));

    expect(setColorizeNames).toHaveBeenCalledWith(expected);
  });
});
