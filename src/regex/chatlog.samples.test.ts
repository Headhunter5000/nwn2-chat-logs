/* eslint-disable max-len */
import { beforeEach, describe, expect, test } from 'vitest';
import CHAT_LOG_PATTERN from './chatlog';

const REAL_LOG_SAMPLES = [
  {
    entry: '[21:15] : [Dialog] Wähle deinen Zielbereich:',
    expected: ['21:15', undefined, undefined, 'Dialog', 'Wähle deinen Zielbereich:'],
  },
  {
    entry: "[21:15] [PlayerOne] Character One: [Dialog] Undrek'Thoz",
    expected: ['21:15', 'PlayerOne', 'Character One', 'Dialog', "Undrek'Thoz"],
  },
  {
    entry: '[21:15] [Server]: [ServerTell] Ihr seid nun in einem unbeschränkten PVP (Spieler gegen Spieler)-Gebiet.',
    expected: [
      '21:15',
      'Server',
      undefined,
      'ServerTell',
      'Ihr seid nun in einem unbeschränkten PVP (Spieler gegen Spieler)-Gebiet.',
    ],
  },
  {
    entry: "[21:29] Aren Vel'koras O'tal De' Mar'en: [Talk] <color=white>*</color><color=lightgreen>nickt Bel'nar freundlich zu</color><color=white>*</color>",
    expected: [
      '21:29',
      undefined,
      "Aren Vel'koras O'tal De' Mar'en",
      'Talk',
      "<color=white>*</color><color=lightgreen>nickt Bel'nar freundlich zu</color><color=white>*</color>",
    ],
  },
  {
    entry: '[21:16] [PlayerTwo] CharacterTwo: [Tell] Highdiho!',
    expected: ['21:16', 'PlayerTwo', 'CharacterTwo', 'Tell', 'Highdiho!'],
  },
  {
    entry: '[21:15] : [Dialog] Erste Zeile\n\nZweite Zeile',
    expected: ['21:15', undefined, undefined, 'Dialog', 'Erste Zeile\n\nZweite Zeile'],
  },
  {
    entry: '[19:39] [Player] CharacterThree [SL]: [Talk] <color=LightSkyBlue><color=white><i>((kafk))</i></color></color>',
    expected: [
      '19:39',
      'Player',
      'CharacterThree [SL]',
      'Talk',
      '<color=LightSkyBlue><color=white><i>((kafk))</i></color></color>',
    ],
  },
  {
    entry: '[19:43] [PlayerOne] Character One: [Talk] <color=white> Roll Target: General Area\n<color=cyan>DMFI Dice Roll for: Dexterity  Mod: 7  TOTAL: 22</color></color>',
    expected: [
      '19:43',
      'PlayerOne',
      'Character One',
      'Talk',
      '<color=white> Roll Target: General Area\n<color=cyan>DMFI Dice Roll for: Dexterity  Mod: 7  TOTAL: 22</color></color>',
    ],
  },
  {
    entry: '[21:14] [-Vanitas-] Liliah Dorn: [Whisper] <color=SlateGray><color=white>Deine Meinung? Also ich will mir meine Belohnung nicht wegen diesem Blödsinn nehmen lassen... *</color><color=lightgreen>leise, finster</color><color=white>*</color></color>',
    expected: [
      '21:14',
      '-Vanitas-',
      'Liliah Dorn',
      'Whisper',
      '<color=SlateGray><color=white>Deine Meinung? Also ich will mir meine Belohnung nicht wegen diesem Blödsinn nehmen lassen... *</color><color=lightgreen>leise, finster</color><color=white>*</color></color>',
    ],
  },
  {
    entry: '[22:03] [Xylvis] Marek [SL]: [Shout] <color=Aquamarine>Offenbar wurde ein Schiff versenkt.</color>',
    expected: [
      '22:03',
      'Xylvis',
      'Marek [SL]',
      'Shout',
      '<color=Aquamarine>Offenbar wurde ein Schiff versenkt.</color>',
    ],
  },
];

describe('CHAT_LOG_PATTERN with real samples', () => {
  beforeEach(() => {
    CHAT_LOG_PATTERN.lastIndex = 0;
  });

  test.each(REAL_LOG_SAMPLES)('parses $entry', ({ entry, expected }) => {
    expect(CHAT_LOG_PATTERN.exec(entry)?.slice(1)).toEqual(expected);
  });
});