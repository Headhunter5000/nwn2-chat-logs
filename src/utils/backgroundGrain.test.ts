import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  encodeToBase64,
  generateGrainImg,
  mixImgWithColor,
} from './backgroundGrain';

const createColorContext = () => {
  const context = {
    fillStyle: '',
    fillRect: vi.fn(),
    getImageData: vi.fn(() => ({
      data: new Uint8ClampedArray(
        context.fillStyle === 'background'
          ? [10, 20, 30, 255]
          : [200, 100, 50, 255],
      ),
    })),
  };

  return context;
};

describe('backgroundGrain', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('generates deterministic pixel data and applies defaults', () => {
    const generated = generateGrainImg({ size: 2 });
    const explicit = generateGrainImg({
      size: 2,
      opacity: 0.55,
      scale: 1,
      contrast: 1,
    });

    expect(generated.size).toBe(2);
    expect(generated.data).toHaveLength(16);
    expect(generated.data).toEqual(explicit.data);

    for (let index = 0; index < generated.data.length; index += 4) {
      expect(generated.data[index]).toBe(0);
      expect(generated.data[index + 1]).toBe(0);
      expect(generated.data[index + 2]).toBe(0);
      expect(generated.data[index + 3]).toBeGreaterThanOrEqual(0);
      expect(generated.data[index + 3]).toBeLessThanOrEqual(255);
    }
  });

  it('clamps scale and contrast and applies custom values', () => {
    const base = generateGrainImg({ size: 2, opacity: 1 });

    expect(generateGrainImg({ size: 2, opacity: 1, scale: 0 })).toEqual(base);
    expect(generateGrainImg({ size: 2, opacity: 1, contrast: -1 })).toEqual(
      generateGrainImg({ size: 2, opacity: 1, contrast: 0 }),
    );
    expect(generateGrainImg({ size: 2, opacity: 1, contrast: 2 }).data).not.toEqual(base.data);
    expect(generateGrainImg({ size: 2, opacity: 1, scale: 2 }).data).not.toEqual(base.data);
  });

  it('mixes grain pixels with background and grain colors', () => {
    const context = createColorContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => context as unknown as CanvasRenderingContext2D,
    );

    const result = mixImgWithColor({
      grain: { data: new Uint8ClampedArray([0, 0, 0, 255]), size: 1 },
      bgColor: 'background',
      grainColor: 'grain',
      intensity: 1,
    });

    expect(result).toEqual({
      data: new Uint8ClampedArray([200, 100, 50, 255]),
      size: 1,
    });
    expect(context.fillRect).toHaveBeenCalledTimes(2);
  });

  it('returns empty data when a canvas context is unavailable', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    expect(mixImgWithColor({
      grain: { data: new Uint8ClampedArray([0, 0, 0, 255]), size: 1 },
      bgColor: 'background',
      grainColor: 'grain',
    })).toEqual({
      data: new Uint8ClampedArray(),
      size: 1,
    });
  });

  it('encodes image data as a data URL', () => {
    const context = { putImageData: vi.fn() };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,test');
    vi.stubGlobal('ImageData', class {
      data: Uint8ClampedArray;
      width: number;
      height: number;

      constructor(data: Uint8ClampedArray, width: number, height: number) {
        this.data = data;
        this.width = width;
        this.height = height;
      }
    });

    expect(encodeToBase64({
      data: new Uint8ClampedArray([0, 0, 0, 255]),
      size: 1,
    })).toBe('data:image/png;base64,test');
    expect(context.putImageData).toHaveBeenCalledOnce();
  });
});
