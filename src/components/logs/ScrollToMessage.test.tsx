import { render } from '@testing-library/react';
import { scrollToElement } from '../../utils/scroll';
import ScrollToMessage from './ScrollToMessage';

vi.mock('../../utils/scroll', () => ({
  scrollToElement: vi.fn(),
}));

describe('ScrollToMessage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(scrollToElement).mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not scroll when index is undefined', () => {
    render(<ScrollToMessage />);
    expect(scrollToElement).not.toHaveBeenCalled();
  });

  it.each([-1, undefined])('does not scroll when index is %s', index => {
    render(<ScrollToMessage index={index} />);
    expect(scrollToElement).not.toHaveBeenCalled();
  });

  it('scrolls to the first message when index is 0', () => {
    render(<ScrollToMessage index={0} />);
    expect(scrollToElement).toHaveBeenCalledWith('#message-0');
  });

  it('scrolls to the message element when index is set', () => {
    vi.mocked(scrollToElement).mockReturnValue(true);
    render(<ScrollToMessage index={5} />);
    expect(scrollToElement).toHaveBeenCalledTimes(1);
    expect(scrollToElement).toHaveBeenCalledWith('#message-5');
  });

  it('retries up to 5 times while the element is missing', () => {
    vi.mocked(scrollToElement).mockReturnValue(false);
    render(<ScrollToMessage index={5} />);

    expect(scrollToElement).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(100);
    expect(scrollToElement).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(400);
    expect(scrollToElement).toHaveBeenCalledTimes(5);

    vi.advanceTimersByTime(1000);
    expect(scrollToElement).toHaveBeenCalledTimes(5);
  });

  it('stops retrying as soon as the element is found', () => {
    vi.mocked(scrollToElement).mockReturnValue(false);
    render(<ScrollToMessage index={5} />);

    vi.advanceTimersByTime(100);
    vi.mocked(scrollToElement).mockReturnValue(true);
    vi.advanceTimersByTime(100);

    expect(scrollToElement).toHaveBeenCalledTimes(3);

    vi.advanceTimersByTime(1000);
    expect(scrollToElement).toHaveBeenCalledTimes(3);
  });

  it('cancels pending retries on unmount', () => {
    vi.mocked(scrollToElement).mockReturnValue(false);
    const { unmount } = render(<ScrollToMessage index={5} />);

    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout');
    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });
});