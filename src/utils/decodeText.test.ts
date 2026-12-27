import { describe, expect, it } from 'vitest';
import { decodeText } from './decodeText';

const toBuffer = (bytes: number[]) => new Uint8Array(bytes).buffer;

describe('decodeText', () => {
  it('decodes UTF-8', () => {
    expect(decodeText(toBuffer([0xc3, 0xa4]))).toBe('ä');
  });

  it('falls back to Windows-1252 for invalid UTF-8', () => {
    expect(decodeText(toBuffer([0xe4]))).toBe('ä');
  });

  it('removes the UTF-8 byte order mark', () => {
    expect(decodeText(toBuffer([0xef, 0xbb, 0xbf, 0x5b]))).toBe('[');
  });
});