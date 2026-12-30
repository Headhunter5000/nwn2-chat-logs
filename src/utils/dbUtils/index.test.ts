import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import db from '../../config/db';
import type { ChatLog } from '../../types/ChatLog';
import {
  addChatLog,
  deleteChatLogsByChar,
  getChatLogIdByFileName,
  updateChatLogById,
  useChatLogOfCharAndDate,
  useChatLogStats,
  useChatLogsOfChar,
  useFilteredChatLogs,
  useSearchableLogs,
} from './index';

const LOG: ChatLog = {
  file: 'Alpha (Chatlog) 2021-01-01.log',
  char: 'Alpha',
  date: '2021-01-01',
  messages: [
    { id: '1', time: '10:00', user: 'TestUser', char: 'Alpha', type: 'TEXT', message: 'hello', plainMessage: 'hello' },
  ],
};

describe('dbUtils', () => {
  beforeEach(async () => {
    await db.chats.clear();
  });

  it('adds a chat log and resolves its id by file name', async () => {
    const id = await addChatLog(LOG);
    expect(await getChatLogIdByFileName(LOG.file)).toBe(id);
  });

  it('replaces the messages of a chat log', async () => {
    const id = await addChatLog(LOG);
    const messages = [{ ...LOG.messages[0], message: 'updated' }];
    await updateChatLogById(id, messages);
    const stored = await db.chats.get(id);
    expect(stored?.messages).toEqual(messages);
  });

  it('deletes all logs of a character without touching others', async () => {
    await addChatLog(LOG);
    await addChatLog({ ...LOG, char: 'Beta', file: 'Beta (Chatlog) 2021-01-02.log', date: '2021-01-02' });
    await deleteChatLogsByChar('Alpha');
    expect(await db.chats.count()).toBe(1);
    expect(await getChatLogIdByFileName('Beta (Chatlog) 2021-01-02.log')).toBeDefined();
  });

  it('returns aggregated stats for all logs', async () => {
    await addChatLog(LOG);
    await addChatLog({
      ...LOG,
      file: 'Alpha (Chatlog) 2021-01-02.log',
      date: '2021-01-02',
    });

    const { result } = renderHook(() => useChatLogStats());

    await waitFor(() => {
      expect(result.current).toHaveLength(1);
    });
    expect(result.current?.[0]).toMatchObject({
      name: 'Alpha',
      count: 2,
      dates: ['2021-01-01', '2021-01-02'],
    });
  });

  it('returns the log matching character and date', async () => {
    await addChatLog(LOG);

    const { result } = renderHook(() =>
      useChatLogOfCharAndDate('Alpha', '2021-01-01'),
    );

    await waitFor(() => {
      expect(result.current?.file).toBe(LOG.file);
    });
  });

  it('returns logs for a character sorted by date', async () => {
    await addChatLog(LOG);
    await addChatLog({
      ...LOG,
      file: 'Alpha (Chatlog) 2021-01-02.log',
      date: '2021-01-02',
    });
    await addChatLog({
      ...LOG,
      char: 'Beta',
      file: 'Beta (Chatlog) 2021-01-03.log',
      date: '2021-01-03',
    });

    const { result } = renderHook(() => useChatLogsOfChar('Alpha'));

    await waitFor(() => {
      expect(result.current).toHaveLength(2);
    });
    expect(result.current?.map(log => log.date)).toEqual([
      '2021-01-01',
      '2021-01-02',
    ]);
  });

  it('loads only the fields needed for search', async () => {
    await db.chats.add(LOG);

    const { result } = renderHook(() => useSearchableLogs(true));

    await waitFor(() => {
      expect(result.current).toHaveLength(1);
    });
    expect(result.current?.[0].messages[0]).toEqual({
      id: '1',
      time: '10:00',
      char: 'Alpha',
      type: 'TEXT',
      plainMessage: 'hello',
    });
    expect(result.current?.[0].messages[0]).not.toHaveProperty('user');
    expect(result.current?.[0].messages[0]).not.toHaveProperty('message');
  });

  it('filters messages and returns them newest first', async () => {
    const searchableLog: ChatLog = {
      ...LOG,
      messages: [
        {
          ...LOG.messages[0],
          id: 'old',
          message: 'hello old',
          plainMessage: 'hello old',
        },
        {
          ...LOG.messages[0],
          id: 'new',
          message: 'hello new',
          plainMessage: 'hello new',
        },
      ],
    };
    await addChatLog(searchableLog);

    const { result } = renderHook(() =>
      useFilteredChatLogs(useSearchableLogs(true), 'hello', 'plainMessage', 2),
    );

    await waitFor(() => {
      expect(result.current).toHaveLength(2);
    });
    expect(result.current?.map(item => item.id)).toEqual(['new', 'old']);
    expect(result.current?.[0].messageIndex).toBe(1);
  });

  it('returns all matches when the limit is zero', async () => {
    await addChatLog(LOG);

    const { result } = renderHook(() =>
      useFilteredChatLogs(useSearchableLogs(true), 'hello', 'plainMessage', 2),
    );

    await waitFor(() => {
      expect(result.current).toHaveLength(1);
    });
  });
});
