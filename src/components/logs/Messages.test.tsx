import { act, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../utils/testUtils';
import Messages from './Messages';

const FILE = 'Test (Chatlog) 2021-01-01.log';
const DATE = '2021-01-01';
const NAME = '<img src=x>';
const USER = '<b>User</b>';

const MESSAGE = {
  id: `${FILE} / 0000`,
  time: '10:00',
  user: USER,
  char: NAME,
  type: 'Talk',
  message: 'hello',
  plainMessage: 'hello',
};

vi.mock('./ScrollToMessage', () => ({
  default: () => null,
}));

describe('Messages', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows user and character names as text, not as HTML', () => {
    const { container } = renderWithProviders(
      <Messages
        dataTestId="log"
        file={FILE}
        date={DATE}
        messages={[MESSAGE]}
      />,
    );

    expect(screen.getByText(NAME)).toBeInTheDocument();
    expect(screen.getByText(USER)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('highlights the row belonging to the requested message index', () => {
    renderWithProviders(
      <Messages
        dataTestId="log"
        file={FILE}
        date={DATE}
        messageIndex={1}
        messages={[
          MESSAGE,
          {
            ...MESSAGE,
            id: `${FILE} / 0001`,
            message: 'second message',
            plainMessage: 'second message',
          },
        ]}
      />,
    );

    const cell = screen.getByText('second message').closest('td');
    expect(cell).toHaveStyle({ backgroundColor: 'rgb(0, 0, 0)' });
  });

  it('remounts the table when the message key changes over time', () => {
    vi.useFakeTimers();
    renderWithProviders(
      <Messages
        dataTestId="log"
        file={FILE}
        date={DATE}
        messageIndex={0}
        messages={[MESSAGE]}
      />,
    );
    const initialTable = screen.getByTestId('log');

    act(() => {
      vi.advanceTimersByTime(100);
    });
    const afterFirstUpdate = screen.getByTestId('log');
    expect(afterFirstUpdate).not.toBe(initialTable);

    act(() => {
      vi.advanceTimersByTime(400);
    });
    expect(screen.getByTestId('log')).not.toBe(afterFirstUpdate);
  });
});
