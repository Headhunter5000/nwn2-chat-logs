/* eslint-disable max-len */
// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  caseInsensitiveIncludes,
  caseInsensitiveIndexOf,
  escapeHtml,
  formatCroppedSearchMessage,
  formatPlainMessage,
  formatSearchMessage,
  getMessageId,
} from './stringUtils';

// An unclosed tag slips past the HTML_TAGS regex.
const ATTACK = '<img src=x onerror=alert(1) ';

const expectEscaped = (html: string) => {
  const template = document.createElement('template');
  template.innerHTML = html;
  expect(template.content.querySelector('img')).toBeNull();
  expect(html).toContain('&lt;img');
};

describe('stringUtils', () => {
  describe('caseInsensitiveIndexOf', () => {
    it('returns the index of a match regardless of case', () => {
      expect(caseInsensitiveIndexOf('Hello World', 'hello')).toBe(0);
      expect(caseInsensitiveIndexOf('Hello World', 'WORLD')).toBe(6);
    });

    it('returns -1 without a match', () => {
      expect(caseInsensitiveIndexOf('FooBar', 'baz')).toBe(-1);
    });
  });

  describe('caseInsensitiveIncludes', () => {
    it('finds a match regardless of case', () => {
      expect(caseInsensitiveIncludes('Hello World', 'hello')).toBe(true);
      expect(caseInsensitiveIncludes('Hello World', 'WORLD')).toBe(true);
    });

    it('returns false without a match', () => {
      expect(caseInsensitiveIncludes('FooBar', 'baz')).toBe(false);
    });
  });

  describe('getMessageId', () => {
    it('combines the file name with a padded index', () => {
      expect(getMessageId('file', 45)).toBe('file / 0045');
    });
  });

  describe('escapeHtml', () => {
    it('escapes &, < and >', () => {
      expect(escapeHtml('a < b && c > d')).toBe('a &lt; b &amp;&amp; c &gt; d');
    });
  });

  describe('formatSearchMessage', () => {
    it('wraps matched text in <strong>', () => {
      const message = 'This is a test string';
      const rendered = formatSearchMessage(message, 'test string');
      expect(rendered).toBe('This is a <strong>test string</strong>');
    });

    it('escapes HTML with a match', () => {
      expectEscaped(formatSearchMessage(`${ATTACK}hello>`, 'hello'));
    });

    it('escapes HTML without a match', () => {
      expectEscaped(formatSearchMessage(`${ATTACK}>`, 'xyz'));
    });
  });

  describe('formatCroppedSearchMessage', () => {
    it('wraps matched text in <strong> and crops the string', () => {
      const message = 'Please make sure to run the test string through the validator function before deploying it live now.';
      const rendered = formatCroppedSearchMessage(message, 'test string', 30);
      expect(rendered).toBe('&hellip; run the <strong>test string</strong> through t&hellip;');
    });

    it('shifts budget to the right if match is at the very beginning', () => {
      const message = 'Test string is at the beginning of this very long message that needs to be cropped.';
      const rendered = formatCroppedSearchMessage(message, 'Test string', 30);
      expect(rendered).toBe('<strong>Test string</strong> is at the beginnin&hellip;');
    });

    it('shifts budget to the left if match is at the very end', () => {
      const message = 'This is a very long message and here at the end is the test string';
      const rendered = formatCroppedSearchMessage(message, 'test string', 30);
      expect(rendered).toBe('&hellip; at the end is the <strong>test string</strong>');
    });

    it('crops a long message without a matching search term', () => {
      const rendered = formatCroppedSearchMessage('abcdefghijklmnopqrstuvwxyz', 'missing', 10);
      expect(rendered).toBe('abcdefghij&hellip;');
    });

    it('escapes HTML with a match', () => {
      expectEscaped(formatCroppedSearchMessage(`${ATTACK}hello`, 'hello'));
    });

    it('escapes HTML in a short message without a match', () => {
      expectEscaped(formatCroppedSearchMessage(`${ATTACK}>`, 'xyz'));
    });

    it('escapes HTML in a cropped message without a match', () => {
      expectEscaped(formatCroppedSearchMessage(`${ATTACK}>`, 'xyz', 20));
    });
  });

  describe('formatPlainMessage', () => {
    it('removes html tags and special markers', () => {
      const raw = '<div>Hello <b>World </b><em>*Note*</em><span> End</span>';
      expect(formatPlainMessage(raw)).toBe('Hello World Note End');
    });

    it('joins lines with one space and drops the trailing line break', () => {
      expect(formatPlainMessage('Hallo\r\n\r\nWelt\n')).toBe('Hallo Welt');
    });
  });
});