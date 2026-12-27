import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  encodeToBase64,
  generateGrainImg,
  mixImgWithColor,
} from '../../utils/backgroundGrain';
import BackgroundTexture from './BackgroundTexture';

vi.mock('../../utils/backgroundGrain', () => ({
  generateGrainImg: vi.fn(() => ({
    data: new Uint8ClampedArray([0, 0, 0, 255]),
    size: 1,
  })),
  mixImgWithColor: vi.fn(() => ({
    data: new Uint8ClampedArray([0, 0, 0, 255]),
    size: 1,
  })),
  encodeToBase64: vi.fn(() => 'data:image/png;base64,test'),
}));

describe('BackgroundTexture', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('requestIdleCallback', undefined);
    vi.stubGlobal('cancelIdleCallback', undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('generates both textures when the fallback scheduler runs', () => {
    render(<BackgroundTexture />);

    expect(generateGrainImg).not.toHaveBeenCalled();
    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(generateGrainImg).toHaveBeenCalledWith({ size: 240, scale: 1, contrast: 5 });
    expect(mixImgWithColor).toHaveBeenCalledTimes(2);
    expect(encodeToBase64).toHaveBeenCalledTimes(2);
  });

  it('cancels a pending idle callback on unmount', () => {
    const schedule = vi.fn(() => 42);
    const cancel = vi.fn();
    vi.stubGlobal('requestIdleCallback', schedule);
    vi.stubGlobal('cancelIdleCallback', cancel);

    const { unmount } = render(<BackgroundTexture />);

    expect(schedule).toHaveBeenCalledOnce();
    unmount();
    expect(cancel).toHaveBeenCalledWith(42);
  });
});
