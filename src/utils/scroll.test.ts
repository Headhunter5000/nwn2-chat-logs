import { scrollTo, scrollToTop, scrollToElement } from './scroll';

describe('scroll', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  describe('scrollTo', () => {
    it('scrolls #app-root to the given top position', () => {
      const el = document.createElement('div');
      el.id = 'app-root';
      el.scroll = vi.fn();
      document.body.appendChild(el);

      scrollTo(100);

      expect(el.scroll).toHaveBeenCalledWith({ top: 100, left: 0, behavior: 'auto' });
    });

    it('uses smooth behavior when requested', () => {
      const el = document.createElement('div');
      el.id = 'app-root';
      el.scroll = vi.fn();
      document.body.appendChild(el);

      scrollTo(100, true);

      expect(el.scroll).toHaveBeenCalledWith({ top: 100, left: 0, behavior: 'smooth' });
    });

    it('falls back to scrollTo when scroll throws', () => {
      const el = document.createElement('div');
      el.id = 'app-root';
      el.scroll = vi.fn(() => {
        throw new Error('scroll not supported');
      });
      el.scrollTo = vi.fn();
      document.body.appendChild(el);

      scrollTo(50);

      expect(el.scrollTo).toHaveBeenCalledWith(0, 50);
    });

    it('does nothing when #app-root is missing', () => {
      expect(() => scrollTo(100)).not.toThrow();
    });
  });

  describe('scrollToTop', () => {
    it('scrolls to the top', () => {
      const el = document.createElement('div');
      el.id = 'app-root';
      el.scroll = vi.fn();
      document.body.appendChild(el);

      scrollToTop();

      expect(el.scroll).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
    });

    it('supports smooth scrolling', () => {
      const el = document.createElement('div');
      el.id = 'app-root';
      el.scroll = vi.fn();
      document.body.appendChild(el);

      scrollToTop(true);

      expect(el.scroll).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' });
    });
  });

  describe('scrollToElement', () => {
    it('scrolls a matching element into view and returns true', () => {
      const el = document.createElement('div');
      el.id = 'message-5';
      el.scrollIntoView = vi.fn();
      document.body.appendChild(el);

      const result = scrollToElement('#message-5');

      expect(result).toBe(true);
      expect(el.scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'auto' });
    });

    it('supports smooth scrolling', () => {
      const el = document.createElement('div');
      el.id = 'message-5';
      el.scrollIntoView = vi.fn();
      document.body.appendChild(el);

      scrollToElement('#message-5', true);

      expect(el.scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'smooth' });
    });

    it('returns false when no element matches', () => {
      expect(scrollToElement('#missing')).toBe(false);
    });
  });
});