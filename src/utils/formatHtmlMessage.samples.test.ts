/* eslint-disable max-len */
import { describe, expect, test } from 'vitest';
import { formatHtmlMessage } from './formatHtmlMessage';

// Real message strings from actual NWN2 chat logs and client output, plus a
// couple of edge cases the synthetic tests in formatHtmlMessage.test.ts do
// not cover.
const REAL_LOG_SAMPLES = [
  {
    entry: 'Ihr seid nun in einem unbeschränkten PVP (Spieler gegen Spieler)-Gebiet.',
    expected: 'Ihr seid nun in einem unbeschränkten PVP (Spieler gegen Spieler)-Gebiet.',
  },
  {
    entry: 'Erste Zeile\n\nZweite Zeile',
    expected: 'Erste Zeile<br />Zweite Zeile',
  },
  {
    entry:
      '<color=white> Roll Target: General Area\n<color=cyan>DMFI Dice Roll for: Dexterity  Mod: 7  TOTAL: 22</color></color>',
    expected: ' Roll Target: General Area<br />DMFI Dice Roll for: Dexterity  Mod: 7  TOTAL: 22',
  },
  {
    entry: '<color=white>((ist das eine Frage?^^9)</color>',
    expected:
      '<span class="text-ooc">ist das eine Frage?^^9)</span>',
  },
  {
    entry: '<color=white> <color=cyan> DMFI Dicebag Result: 1d20 = 3</color></color>',
    expected: '  DMFI Dicebag Result: 1d20 = 3',
  },
  {
    entry: '<color=white>*</color><color=lightgreen>Prüft den Wegweiser</color><color=white>*</color>',
    expected: '<span class="text-emote">Prüft den Wegweiser</span>',
  },
  {
    entry: '<color=white><i>((also da bin ich ^^))</i></color>',
    expected: '<span class="text-ooc">also da bin ich ^^</span>',
  },
];

describe('formatHtmlMessage with real samples', () => {
  test.each(REAL_LOG_SAMPLES)('formats $entry', ({ entry, expected }) => {
    expect(formatHtmlMessage(entry)).toBe(expected);
  });
});
