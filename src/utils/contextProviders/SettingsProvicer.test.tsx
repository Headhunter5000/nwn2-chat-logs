import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useContext } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { SettingsContext } from './SettingsContext';
import { SettingsProvider } from './SettingsProvicer';

// Reads the context so the provider's state can be observed and changed.
const Probe = () => {
  const { themeMode, colorizeNames, setThemeMode, setColorizeNames } = useContext(SettingsContext);
  return (
    <>
      <span data-testid="theme-mode">{themeMode}</span>
      <span data-testid="colorize-names">{String(colorizeNames)}</span>
      <button onClick={() => setThemeMode('dark')}>set dark</button>
      <button onClick={() => setColorizeNames(false)}>disable colorize names</button>
    </>
  );
};

describe('SettingsProvider', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('falls back to the default settings', () => {
    render(
      <SettingsProvider>
        <Probe />
      </SettingsProvider>,
    );
    expect(screen.getByTestId('theme-mode')).toHaveTextContent('light');
    expect(screen.getByTestId('colorize-names')).toHaveTextContent('true');
  });

  it('merges persisted settings into the defaults', () => {
    localStorage.setItem('settings', JSON.stringify({ themeMode: 'dark' }));
    render(
      <SettingsProvider>
        <Probe />
      </SettingsProvider>,
    );
    expect(screen.getByTestId('theme-mode')).toHaveTextContent('dark');
    // colorizeNames was not persisted, so the default must survive the merge.
    expect(screen.getByTestId('colorize-names')).toHaveTextContent('true');
  });

  it('persists a partial update without losing other settings', async () => {
    render(
      <SettingsProvider>
        <Probe />
      </SettingsProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'set dark' }));
    expect(screen.getByTestId('theme-mode')).toHaveTextContent('dark');
    expect(JSON.parse(localStorage.getItem('settings') ?? '')).toEqual({
      themeMode: 'dark',
      colorizeNames: true,
    });
  });

  it('persists colorize names updates', async () => {
    render(
      <SettingsProvider>
        <Probe />
      </SettingsProvider>,
    );

    await userEvent.click(
      screen.getByRole('button', { name: 'disable colorize names' }),
    );

    expect(screen.getByTestId('colorize-names')).toHaveTextContent('false');
    expect(JSON.parse(localStorage.getItem('settings') ?? '')).toEqual({
      themeMode: 'light',
      colorizeNames: false,
    });
  });

  // Documents current behavior: corrupted persisted JSON is parsed without
  // a guard and crashes the provider on first render.
  it('throws when the persisted settings are not valid JSON', () => {
    localStorage.setItem('settings', '{oops');
    expect(() =>
      render(
        <SettingsProvider>
          <Probe />
        </SettingsProvider>,
      ),
    ).toThrow();
  });
});
