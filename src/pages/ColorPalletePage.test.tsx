import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import themeColors from '../config/themeColors';
import { renderWithProviders } from '../utils/testUtils';
import ColorPalletePage from './ColorPalletePage';

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
const writeText = vi.fn();

describe('ColorPalletePage', () => {
  beforeEach(() => {
    writeText.mockReset();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    if (originalClipboard) {
      Object.defineProperty(navigator, 'clipboard', originalClipboard);
    } else {
      Reflect.deleteProperty(navigator, 'clipboard');
    }
  });

  it('renders the grouped color palette', () => {
    renderWithProviders(<ColorPalletePage />);

    expect(screen.getByText('Color Palette')).toBeInTheDocument();
    expect(screen.getByText('gold')).toBeInTheDocument();
    expect(screen.getByText('gold-100')).toBeInTheDocument();
    expect(screen.getByText('gray-900')).toBeInTheDocument();
  });

  it('copies a color and resets the feedback after 1500 ms', () => {
    vi.useFakeTimers();
    renderWithProviders(<ColorPalletePage />);

    fireEvent.click(screen.getByText('gold-100'));

    expect(writeText).toHaveBeenCalledWith(themeColors['gold-100']);
    expect(screen.getByText('Copied!')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(screen.queryByText('Copied!')).not.toBeInTheDocument();
  });
});
