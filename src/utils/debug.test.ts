import { afterEach, describe, expect, it, vi } from 'vitest';
import { Timer } from './debug';

describe('Timer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts and stops the timer with the elapsed time', () => {
    vi.spyOn(Date, 'now')
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(1250);

    const timer = new Timer('import');

    expect(timer.name).toBe('import');
    expect(timer.start()).toBe(timer);
    expect(timer.stop()).toBe('import took 250 ms');
  });
});
