import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ChatLogsContext } from '../../utils/contextProviders/StatsContext';
import { renderWithProviders } from '../../utils/testUtils';
import LogCalendar from './LogCalendar';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>();

  return {
    ...actual,
    useNavigate: () => navigate,
  };
});

vi.mock('grommet', async importOriginal => {
  const actual = await importOriginal<typeof import('grommet')>();

  return {
    ...actual,
    Calendar: ({
      children,
      onSelect,
    }: {
      children: (props: { date: Date; day: number }) => ReactNode;
      onSelect: (date: string) => void;
    }) => (
      <div data-testid="calendar">
        <button onClick={() => onSelect('2021-01-02')}>select date</button>
        {children({ date: new Date('2021-01-02T00:00:00.000Z'), day: 2 })}
        {children({ date: new Date('2021-01-03T00:00:00.000Z'), day: 3 })}
      </div>
    ),
    Drop: ({
      children,
      onClickOutside,
      onEsc,
    }: {
      children: ReactNode;
      onClickOutside: () => void;
      onEsc: () => void;
    }) => (
      <div data-testid="drop">
        <button onClick={onClickOutside}>outside</button>
        <button onClick={onEsc}>escape</button>
        {children}
      </div>
    ),
  };
});

const statsByChar = {
  TestChar: {
    dates: ['2021-01-02'],
    firstDate: '2021-01-01',
    lastDate: '2021-01-03',
    count: 1,
  },
};

const renderCalendar = (char = 'TestChar') => renderWithProviders(
  <ChatLogsContext.Provider value={{ stats: [], statsByChar, isLoading: false }}>
    <LogCalendar char={char} currentDate="2021-01-01" />
  </ChatLogsContext.Provider>,
);

describe('LogCalendar', () => {
  beforeEach(() => {
    navigate.mockReset();
  });

  it('opens the calendar and marks dates from stats', async () => {
    const user = userEvent.setup();
    renderCalendar();

    expect(screen.queryByTestId('drop')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button'));

    expect(screen.getByTestId('drop')).toBeInTheDocument();
    expect(screen.getByTestId('calendar-day-2')).toHaveAttribute('data-is-marked', 'true');
    expect(screen.getByTestId('calendar-day-3')).toHaveAttribute('data-is-marked', 'false');
  });

  it('closes on outside click and Escape', async () => {
    const user = userEvent.setup();
    renderCalendar();

    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('button', { name: 'outside' }));
    expect(screen.queryByTestId('drop')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('button', { name: 'escape' }));
    expect(screen.queryByTestId('drop')).not.toBeInTheDocument();
  });

  it('navigates when a date is selected', async () => {
    const user = userEvent.setup();
    renderCalendar();

    await user.click(screen.getByRole('button'));
    await user.click(screen.getByRole('button', { name: 'select date' }));

    expect(navigate).toHaveBeenCalledWith('/characters/TestChar/2021-01-02');
  });

  it('renders unmarked days when the character has no stats', async () => {
    const user = userEvent.setup();
    renderCalendar('Missing');

    await user.click(screen.getByRole('button'));

    expect(screen.getByTestId('calendar-day-2')).toHaveAttribute('data-is-marked', 'false');
    expect(screen.getByTestId('calendar-day-3')).toHaveAttribute('data-is-marked', 'false');
  });
});
