import { describe, expect, it } from 'vitest';
import type { ChatLog } from '../../types/ChatLog';
import { finalFilterLogs, preFilterLogs } from './searchFilters';

// Minimal mock ChatLog type inline for tests
interface MockMessage {
  char?: string,
  plainMessage: string;
}
interface MockChatLog {
  file: string,
  char: string; // owner
  date: string;
  messages: MockMessage[];
}

const logs: MockChatLog[] = [
  {
    file: 'file1.log',
    char: 'Alice Mayer',
    date: '2023-01-01',
    messages: [
      { char: 'Lukas Weber', plainMessage: 'Hello World' },
      { char: 'Leon Klein', plainMessage: 'Goodbye' },
    ],
  },
  {
    file: 'file2.log',
    char: 'Bob Olsen',
    date: '2023-02-01',
    messages: [
      { char: 'Hanna Koch', plainMessage: 'hi there' },
      { char: 'Noah Richter', plainMessage: 'Yo, hello again' },
    ],
  },
];

describe('preFilterLogs', () => {
  it('filter case-insensitive', () => {
    const hasMatch = preFilterLogs('world', 'plainMessage')(logs[0] as ChatLog);
    expect(hasMatch).toBe(true);
    const noMatch = preFilterLogs('missing', 'plainMessage')(logs[0] as ChatLog);
    expect(noMatch).toBe(false);
  });

  it('filter based on char', () => {
    const hasMatch = preFilterLogs('weber', 'char')(logs[0] as ChatLog);
    expect(hasMatch).toBe(true);
    const noMatch = preFilterLogs('Ken', 'char')(logs[0] as ChatLog);
    expect(noMatch).toBe(false);
  });
});

describe('finalFilterLogs', () => {
  const multiMatchLogs = [
    {
      file: 'file1.log',
      char: 'Alice Mayer',
      date: '2023-01-01',
      messages: [
        { char: 'Lukas Weber', plainMessage: 'Hello World' },
        { char: 'Leon Klein', plainMessage: 'world again' },
        { char: 'Lukas Weber', plainMessage: 'Goodbye' },
      ],
    },
  ] as ChatLog[];

  it('returns matches in reverse message order with the original metadata', () => {
    const result = finalFilterLogs('world', 'plainMessage', 50)(multiMatchLogs);

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      messageIndex: 1,
      owner: 'Alice Mayer',
      char: 'Leon Klein',
      date: '2023-01-01',
      plainMessage: 'world again',
      formattedMessage: '<strong>world</strong> again',
    });
    expect(result[1]).toMatchObject({
      messageIndex: 0,
      owner: 'Alice Mayer',
      char: 'Lukas Weber',
      date: '2023-01-01',
      plainMessage: 'Hello World',
      formattedMessage: 'Hello <strong>World</strong>',
    });
  });

  it('filters by char case-insensitively', () => {
    const result = finalFilterLogs('hanna', 'char', 10)(logs as ChatLog[]);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      messageIndex: 0,
      owner: 'Bob Olsen',
      char: 'Hanna Koch',
      formattedChar: '<strong>Hanna</strong> Koch',
    });
  });

  it('stops at the requested limit', () => {
    const result = finalFilterLogs('world', 'plainMessage', 1)(multiMatchLogs);

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      messageIndex: 1,
      plainMessage: 'world again',
    });
  });

  it('returns all matches when the limit is zero', () => {
    const result = finalFilterLogs('world', 'plainMessage', 0)(multiMatchLogs);

    expect(result).toHaveLength(2);
  });

  it('treats regex special characters literally', () => {
    const literalLogs = [
      {
        file: 'file.log',
        char: 'Alice Mayer',
        date: '2023-01-01',
        messages: [
          { char: 'Lukas Weber', plainMessage: 'a.b' },
          { char: 'Leon Klein', plainMessage: 'axb' },
        ],
      },
    ] as ChatLog[];

    const result = finalFilterLogs('a.b', 'plainMessage', 50)(literalLogs);

    expect(result).toHaveLength(1);
    expect(result[0].plainMessage).toBe('a.b');
  });

  it('stops before processing later logs after reaching the limit', () => {
    const laterLogs = [
      ...multiMatchLogs,
      {
        file: 'file2.log',
        char: 'Bob Olsen',
        date: '2023-02-01',
        messages: [
          { char: 'Noah Richter', plainMessage: 'world later' },
        ],
      },
    ] as ChatLog[];

    const result = finalFilterLogs('world', 'plainMessage', 1)(laterLogs);

    expect(result).toHaveLength(1);
    expect(result[0].owner).toBe('Alice Mayer');
  });

  it('uses an empty formatted char when the message has no char', () => {
    const logsWithoutChar = [
      {
        file: 'file.log',
        char: 'Alice Mayer',
        date: '2023-01-01',
        messages: [
          { plainMessage: 'world' },
        ],
      },
    ] as ChatLog[];

    const result = finalFilterLogs('world', 'plainMessage', 1)(logsWithoutChar);

    expect(result[0].formattedChar).toBe('');
  });
});
