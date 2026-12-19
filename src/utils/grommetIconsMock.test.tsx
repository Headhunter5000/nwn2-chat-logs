import { render } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import * as icons from './grommetIconsMock';

// Spiegelt den internen (nicht exportierten) IconSize-Typ der Mock-Datei
type IconSize = 'small' | 'medium' | 'large' | number;

describe('grommetIconsMock', () => {
  // create() loggt die berechnete Size bei jedem Render – unterdrücken, damit
  // die Test-Output nicht mit Debug-Logs flutet
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // lucide rendert Icons als aria-hidden SVGs (kein-accessible role),
  // daher direkte DOM-Query für die Size-Attribute
  const svgOf = (container: HTMLElement) => container.querySelector('svg');

  describe('size mapping', () => {
    it('maps "small" to 24px', () => {
      const { container } = render(<icons.Search size="small" />);
      const svg = svgOf(container);
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('width')).toBe('24');
      expect(svg?.getAttribute('height')).toBe('24');
    });

    it('maps "medium" to 32px', () => {
      const { container } = render(<icons.Search size="medium" />);
      expect(svgOf(container)?.getAttribute('width')).toBe('32');
      expect(svgOf(container)?.getAttribute('height')).toBe('32');
    });

    it('maps "large" to 48px', () => {
      const { container } = render(<icons.Search size="large" />);
      expect(svgOf(container)?.getAttribute('width')).toBe('48');
      expect(svgOf(container)?.getAttribute('height')).toBe('48');
    });

    it('falls back to 24px for an unknown string size', () => {
      const { container } = render(<icons.Search size={'xl' as IconSize} />);
      expect(svgOf(container)?.getAttribute('width')).toBe('24');
    });

    it('falls back to 24px for numeric sizes', () => {
      // Der Zahl-Branch in create() ist auskommentiert – Zahlen fallen auf small zurück
      const { container } = render(<icons.Search size={42} />);
      expect(svgOf(container)?.getAttribute('width')).toBe('24');
    });
  });

  describe('Blank', () => {
    it('renders nothing', () => {
      const { container } = render(<icons.Blank />);
      expect(container.innerHTML).toBe('');
    });
  });

  describe('aliases', () => {
    it('Search and FormSearch reference the same component', () => {
      expect(icons.Search).toBe(icons.FormSearch);
    });

    it('Previous and FormPrevious reference the same component', () => {
      expect(icons.Previous).toBe(icons.FormPrevious);
    });

    it('Next and FormNext reference the same component', () => {
      expect(icons.Next).toBe(icons.FormNext);
    });

    it('Close and FormClose reference the same component', () => {
      expect(icons.Close).toBe(icons.FormClose);
    });

    it('ChevronDown and Down reference the same component', () => {
      expect(icons.ChevronDown).toBe(icons.Down);
    });

    it('Calendar and FormCalendar reference the same component', () => {
      expect(icons.Calendar).toBe(icons.FormCalendar);
    });
  });

  describe('create logging', () => {
    it('logs the requested size and the resolved pixel value', () => {
      const logSpy = vi.spyOn(console, 'log');
      render(<icons.Search size="medium" />);
      expect(logSpy).toHaveBeenCalledWith({ size: 'medium', sizeValue: 32 });
    });
  });

  describe('base', () => {
    it('is an empty object', () => {
      expect(icons.base).toEqual({});
    });
  });

  describe('exports', () => {
    it('all exports are defined', () => {
      const exportNames = Object.keys(icons);
      expect(exportNames.length).toBeGreaterThan(0);
      for (const name of exportNames) {
        expect((icons as Record<string, unknown>)[name]).toBeDefined();
      }
    });
  });
});