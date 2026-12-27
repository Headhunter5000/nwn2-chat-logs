import { screen } from '@testing-library/react';
import { renderWithProviders } from '../../utils/testUtils';
import Messages from './Messages';

const NAME = '<img src=x>';
const USER = '<b>User</b>';

describe('Messages', () => {
  it('shows user and character names as text, not as HTML', () => {
    const { container } = renderWithProviders(
      <Messages
        dataTestId="log"
        file="Test (Chatlog) 2021-01-01.log"
        date="2021-01-01"
        messages={[{
          id: '1',
          time: '10:00',
          user: USER,
          char: NAME,
          type: 'Talk',
          message: 'hello',
          plainMessage: 'hello',
        }]}
      />,
    );

    expect(screen.getByText(NAME)).toBeInTheDocument();
    expect(screen.getByText(USER)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });
});