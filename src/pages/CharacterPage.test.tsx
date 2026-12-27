import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '../utils/testUtils';
import CharacterPage from './CharacterPage';

const CHAR = 'TestChar';
const LAST_DATE = '2021-01-03';

const CHARS = [
  {
    name: CHAR,
    dates: ['2021-01-01', '2021-01-02', '2021-01-03'],
    firstDate: '2021-01-01',
    lastDate: '2021-01-03',
    count: 15,
  },
];

const LOGS = {
  file: 'TestChar (Chatlog) 2021-01-03.log',
  messages: [{
    id: '1',
    time: '19:30',
    user: 'TestUser',
    char: 'TestChar',
    type: 'Talk',
    message: 'Test message 1',
    plainMessage: 'Test message 1',
  }],
};

const routerState = vi.hoisted(() => ({
  params: { char: 'TestChar', date: '2021-01-03' } as {
    char?: string;
    date?: string;
    index?: string;
  },
  navigate: vi.fn(),
}));

vi.mock('react-router', async importOriginal => {
  const actual = await importOriginal<typeof import('react-router')>();

  return {
    ...actual,
    useParams: () => routerState.params,
    useSearchParams: () => [{ get: () => undefined }],
    useNavigate: () => routerState.navigate,
  };
});

vi.mock('../utils/dbUtils', () => ({
  useChatLogStats: () => CHARS,
  useChatLogOfCharAndDate: () => LOGS,
}));

describe('CharacterPage', () => {
  beforeEach(() => {
    routerState.params = { char: CHAR, date: LAST_DATE };
    routerState.navigate.mockReset();
  });

  it('renders component', async () => {
    renderWithProviders(<CharacterPage />);
    expect(await screen.findByTestId('page-header')).toBeInTheDocument();
    expect(screen.getByTestId(`chat-log-${CHAR}-${LAST_DATE}`)).toBeInTheDocument();
  });

  it('redirects to the last date when the route date is missing', async () => {
    routerState.params = { char: CHAR };

    renderWithProviders(<CharacterPage />);

    await waitFor(() => {
      expect(routerState.navigate).toHaveBeenCalledWith(
        `/characters/${CHAR}/${LAST_DATE}`,
        { replace: true },
      );
    });
  });

  it('throws a 404 response for an unknown character', () => {
    routerState.params = { char: 'Unknown', date: LAST_DATE };
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    let thrown: unknown;

    try {
      renderWithProviders(<CharacterPage />);
    } catch (error) {
      thrown = error;
    } finally {
      consoleError.mockRestore();
    }

    expect(thrown).toBeInstanceOf(Response);
    expect((thrown as Response).status).toBe(404);
  });
});
