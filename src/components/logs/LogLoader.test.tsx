import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import LogLoader from './LogLoader';

const { messagesMock, useChatLogOfCharAndDate } = vi.hoisted(() => ({
  messagesMock: vi.fn(),
  useChatLogOfCharAndDate: vi.fn(),
}));

vi.mock('../../utils/dbUtils', () => ({
  useChatLogOfCharAndDate,
}));

vi.mock('./MessageStyles', () => ({
  default: () => null,
}));

vi.mock('./Messages', () => ({
  default: (props: { messageIndex?: number, dataTestId: string }) => {
    messagesMock(props);
    return <div data-testid={props.dataTestId} />;
  },
}));

describe('LogLoader', () => {
  beforeEach(() => {
    messagesMock.mockReset();
    useChatLogOfCharAndDate.mockReset();
  });

  it('renders nothing when no log is available', () => {
    useChatLogOfCharAndDate.mockReturnValue(undefined);

    const { container } = render(
      <LogLoader char="TestChar" date="2021-01-01" />,
    );

    expect(container).toBeEmptyDOMElement();
    expect(useChatLogOfCharAndDate).toHaveBeenCalledWith('TestChar', '2021-01-01');
    expect(messagesMock).not.toHaveBeenCalled();
  });

  it('renders nothing when the log has no messages property', () => {
    useChatLogOfCharAndDate.mockReturnValue({ file: 'test.log' });

    const { container } = render(
      <LogLoader char="TestChar" date="2021-01-01" />,
    );

    expect(container).toBeEmptyDOMElement();
    expect(messagesMock).not.toHaveBeenCalled();
  });

  it('converts the route index to a number for Messages', () => {
    useChatLogOfCharAndDate.mockReturnValue({
      id: 1,
      file: 'test.log',
      char: 'TestChar',
      date: '2021-01-01',
      messages: [],
    });

    render(<LogLoader char="TestChar" date="2021-01-01" index="2" />);

    expect(messagesMock).toHaveBeenCalledWith(expect.objectContaining({
      file: 'test.log',
      messages: [],
      messageIndex: 2,
      dataTestId: 'chat-log-TestChar-2021-01-01',
    }));
  });

  it('passes an undefined message index when the route index is omitted', () => {
    useChatLogOfCharAndDate.mockReturnValue({
      id: 1,
      file: 'test.log',
      char: 'TestChar',
      date: '2021-01-01',
      messages: [],
    });

    render(<LogLoader char="TestChar" date="2021-01-01" />);

    expect(messagesMock).toHaveBeenCalledWith(expect.objectContaining({
      messageIndex: undefined,
    }));
  });
});
