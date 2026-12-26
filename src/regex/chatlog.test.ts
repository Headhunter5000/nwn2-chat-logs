/* eslint-disable max-len */
import { beforeEach, describe, expect, test } from 'vitest';
import { expectToEqualJSON } from '../utils/testUtils';
import CHAT_LOG_PATTERN from './chatlog';

const LOREM_IPSUM = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';

const ENTRY_SRV_TIME = '12:33';
const ENTRY_SRV_USER = 'Server';
const ENTRY_SRV_CHAR = undefined;
const ENTRY_SRV_TYPE = 'ServerTell';
const ENTRY_SRV_MESSAGE = LOREM_IPSUM;
const ENTRY_SRV = `[${ENTRY_SRV_TIME}] [${ENTRY_SRV_USER}]: [${ENTRY_SRV_TYPE}] ${ENTRY_SRV_MESSAGE}`;

const ENTRY_DL_TIME = '12:34';
const ENTRY_DL_USER = undefined;
const ENTRY_DL_CHAR = undefined;
const ENTRY_DL_TYPE = 'Dialog';
const ENTRY_DL_MESSAGE = `${LOREM_IPSUM}\n${LOREM_IPSUM}\n${LOREM_IPSUM}`;
const ENTRY_DL = `[${ENTRY_DL_TIME}] : [${ENTRY_DL_TYPE}] ${ENTRY_DL_MESSAGE}`;

const ENTRY_GM_TIME = '12:35';
const ENTRY_GM_USER = undefined;
const ENTRY_GM_CHAR = 'Character_GM';
const ENTRY_GM_TYPE = 'Talk';
const ENTRY_GM_MESSAGE = `<color=white>${LOREM_IPSUM}</color>`;
const ENTRY_GM = `[${ENTRY_GM_TIME}] ${ENTRY_GM_CHAR}: [${ENTRY_GM_TYPE}] ${ENTRY_GM_MESSAGE}`;

const ENTRY_A_TIME = '12:36';
const ENTRY_A_USER = 'User Foo';
const ENTRY_A_CHAR = 'Character Bar';
const ENTRY_A_TYPE = 'Talk';
const ENTRY_A_MESSAGE = `<color=white>${LOREM_IPSUM} *</color><color=lightgreen>${LOREM_IPSUM}</color><color=white>*</color>`;
const ENTRY_A = `[${ENTRY_A_TIME}] [${ENTRY_A_USER}] ${ENTRY_A_CHAR}: [${ENTRY_A_TYPE}] ${ENTRY_A_MESSAGE}`;

const ENTRY_B_TIME = '12:37';
const ENTRY_B_USER = 'User_A';
const ENTRY_B_CHAR = 'Character_A';
const ENTRY_B_TYPE = 'Tell';
const ENTRY_B_MESSAGE = LOREM_IPSUM;
const ENTRY_B = `[${ENTRY_B_TIME}] [${ENTRY_B_USER}] ${ENTRY_B_CHAR}: [${ENTRY_B_TYPE}] ${ENTRY_B_MESSAGE}`;

describe('CHAT_LOG_PATTERN', () => {
  beforeEach(() => {
    CHAT_LOG_PATTERN.lastIndex = 0;
  });

  test('regex pattern is valid', () => {
    expect(CHAT_LOG_PATTERN).toBeInstanceOf(RegExp);
  });

  test('matches server tell entry', () => {
    const expected = [
      ENTRY_SRV,
      ENTRY_SRV_TIME,
      ENTRY_SRV_USER,
      ENTRY_SRV_CHAR,
      ENTRY_SRV_TYPE,
      ENTRY_SRV_MESSAGE,
    ];

    const actual = CHAT_LOG_PATTERN.exec(ENTRY_SRV);

    expectToEqualJSON(actual, expected);
  });

  test('matches dialog entry', () => {
    const expected = [
      ENTRY_DL,
      ENTRY_DL_TIME,
      ENTRY_DL_USER,
      ENTRY_DL_CHAR,
      ENTRY_DL_TYPE,
      ENTRY_DL_MESSAGE,
    ];

    const actual = CHAT_LOG_PATTERN.exec(ENTRY_DL);

    expectToEqualJSON(actual, expected);
  });

  test('matches game master talk entry', () => {
    const expected = [
      ENTRY_GM,
      ENTRY_GM_TIME,
      ENTRY_GM_USER,
      ENTRY_GM_CHAR,
      ENTRY_GM_TYPE,
      ENTRY_GM_MESSAGE,
    ];

    const actual = CHAT_LOG_PATTERN.exec(ENTRY_GM);

    expectToEqualJSON(actual, expected);
  });

  test('matches player talk entry', () => {
    const expected = [
      ENTRY_A,
      ENTRY_A_TIME,
      ENTRY_A_USER,
      ENTRY_A_CHAR,
      ENTRY_A_TYPE,
      ENTRY_A_MESSAGE,
    ];

    const actual = CHAT_LOG_PATTERN.exec(ENTRY_A);

    expectToEqualJSON(actual, expected);
  });

  test('matches player tell entry', () => {
    const expected = [
      ENTRY_B,
      ENTRY_B_TIME,
      ENTRY_B_USER,
      ENTRY_B_CHAR,
      ENTRY_B_TYPE,
      ENTRY_B_MESSAGE,
    ];

    const actual = CHAT_LOG_PATTERN.exec(ENTRY_B);

    expectToEqualJSON(actual, expected);
  });

  test('matches representative structures from a real chat log', () => {
    const samples = [
      {
        entry: '[21:15] : [Dialog] Wähle deinen Zielbereich:',
        expected: ['21:15', undefined, undefined, 'Dialog', 'Wähle deinen Zielbereich:'],
      },
      {
        entry: "[21:15] [Headhunter5000] Akordia Navar: [Dialog] Har'dor'kar",
        expected: ['21:15', 'Headhunter5000', 'Akordia Navar', 'Dialog', "Har'dor'kar"],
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
        entry: "[21:29] Vlone Arkenrahel Qu'ellar De' Jiv'undus: [Talk] <color=white>*</color><color=lightgreen>nickt Dur'gos freundlich zu</color><color=white>*</color>",
        expected: [
          '21:29',
          undefined,
          "Vlone Arkenrahel Qu'ellar De' Jiv'undus",
          'Talk',
          "<color=white>*</color><color=lightgreen>nickt Dur'gos freundlich zu</color><color=white>*</color>",
        ],
      },
      {
        entry: '[21:16] [Necrobaw] Rauvyl: [Tell] Highdiho!',
        expected: ['21:16', 'Necrobaw', 'Rauvyl', 'Tell', 'Highdiho!'],
      },
      {
        entry: '[21:15] : [Dialog] Erste Zeile\n\nZweite Zeile',
        expected: ['21:15', undefined, undefined, 'Dialog', 'Erste Zeile\n\nZweite Zeile'],
      },
      {
        entry: '[19:39] [Xylvis] Marek [SL]: [Talk] <color=LightSkyBlue><color=white><i>((kafk))</i></color></color>',
        expected: [
          '19:39',
          'Xylvis',
          'Marek [SL]',
          'Talk',
          '<color=LightSkyBlue><color=white><i>((kafk))</i></color></color>',
        ],
      },
      {
        entry: '[19:43] [Headhunter5000] Akordia Navar: [Talk] <color=white> Roll Target: General Area\n<color=cyan>DMFI Dice Roll for: Dexterity  Mod: 7  TOTAL: 22</color></color>',
        expected: [
          '19:43',
          'Headhunter5000',
          'Akordia Navar',
          'Talk',
          '<color=white> Roll Target: General Area\n<color=cyan>DMFI Dice Roll for: Dexterity  Mod: 7  TOTAL: 22</color></color>',
        ],
      },
    ];

    for (const { entry, expected } of samples) {
      CHAT_LOG_PATTERN.lastIndex = 0;
      expect(CHAT_LOG_PATTERN.exec(entry)?.slice(1)).toEqual(expected);
    }
  });

  test('matches the fixed SL character suffix', () => {
    const entry = '[22:16] [Xylvis] Marek [SL]: [Talk] <color=white>Test</color>';
    const expected = [
      '22:16',
      'Xylvis',
      'Marek [SL]',
      'Talk',
      '<color=white>Test</color>',
    ];

    CHAT_LOG_PATTERN.lastIndex = 0;
    expect(CHAT_LOG_PATTERN.exec(entry)?.slice(1)).toEqual(expected);
  });

  test('does not accept other bracketed character suffixes', () => {
    const entry = '[12:00] [User] Char [XX]: [Talk] hello';
    CHAT_LOG_PATTERN.lastIndex = 0;

    expect(CHAT_LOG_PATTERN.exec(entry)).toBeNull();
  });

  test('keeps later message tags inside the message', () => {
    const entry = '[12:00] [User] Char: [Talk] hello [SL]: [Talk] next';
    const expected = [
      '12:00',
      'User',
      'Char',
      'Talk',
      'hello [SL]: [Talk] next',
    ];

    CHAT_LOG_PATTERN.lastIndex = 0;
    expect(CHAT_LOG_PATTERN.exec(entry)?.slice(1)).toEqual(expected);
  });

  test('does not swallow the next entry when the message is empty', () => {
    const text = '[12:00] [User] Char: [Talk] \n[12:01] [User] Char: [Talk] next';
    const actual = [...text.matchAll(CHAT_LOG_PATTERN)].map(match => match.slice(1));

    expect(actual).toEqual([
      ['12:00', 'User', 'Char', 'Talk', ''],
      ['12:01', 'User', 'Char', 'Talk', 'next'],
    ]);
  });

  test('keeps the next entry after blank lines and at text end', () => {
    const samples = [
      { separator: '\n\n', firstMessage: 'hello\n' },
      { separator: '\r\n\r\n', firstMessage: 'hello\r\n' },
      { separator: '\r\r', firstMessage: 'hello\r' },
    ];

    for (const { separator, firstMessage } of samples) {
      const text = `[12:00] [User] Char: [Talk] hello${separator}[12:01] [User] Char: [Talk] next`;
      const actual = [...text.matchAll(CHAT_LOG_PATTERN)].map(match => match.slice(1));

      expect(actual).toEqual([
        ['12:00', 'User', 'Char', 'Talk', firstMessage],
        ['12:01', 'User', 'Char', 'Talk', 'next'],
      ]);
    }

    for (const ending of ['', '\n', '\r\n', '\r']) {
      const text = `[12:00] [User] Char: [Talk] hello${ending}`;
      CHAT_LOG_PATTERN.lastIndex = 0;

      expect(CHAT_LOG_PATTERN.exec(text)?.slice(1)).toEqual([
        '12:00',
        'User',
        'Char',
        'Talk',
        'hello',
      ]);
    }
  });

  test('matches multiple entries', () => {
    const expected = [
      [
        `${ENTRY_DL}\n`,
        ENTRY_DL_TIME,
        ENTRY_DL_USER,
        ENTRY_DL_CHAR,
        ENTRY_DL_TYPE,
        ENTRY_DL_MESSAGE,
      ],
      [
        ENTRY_A,
        ENTRY_A_TIME,
        ENTRY_A_USER,
        ENTRY_A_CHAR,
        ENTRY_A_TYPE,
        ENTRY_A_MESSAGE,
      ],
    ];

    const actual = [...`${ENTRY_DL}\n${ENTRY_A}`.matchAll(CHAT_LOG_PATTERN)];

    expectToEqualJSON(actual, expected);
  });
});
