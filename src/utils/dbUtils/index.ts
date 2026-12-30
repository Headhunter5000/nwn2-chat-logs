import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import db from '../../config/db';
import type {
  ChatLog,
  ChatLogMessage,
  SearchableChatLog,
} from '../../types/ChatLog';
import type { SearchColumn } from '../../types/SearchColumn';
import aggregateStats, { type NameAndDate } from './aggregateStats';
import { finalFilterLogs } from './searchFilters';
import { toSearchableChatLog } from './searchIndex';

export const useChatLogStats = () =>
  useLiveQuery(() =>
    db.chats
      .orderBy('[char+date]')
      .keys(keys => keys as unknown as NameAndDate[])
      .then(aggregateStats),
  );

export const useChatLogOfCharAndDate = (
  char: string,
  date: string,
): ChatLog | undefined =>
  useLiveQuery(
    () => db.chats.where({ char, date }).first(),
    [char, date],
  );

export const useChatLogsOfChar = (char: string): ChatLog[] | undefined =>
  useLiveQuery(
    () => db.chats.where({ char }).sortBy('date'),
    [char],
  );

export const useSearchableLogs = (
  enabled: boolean,
): SearchableChatLog[] | undefined =>
  useLiveQuery(
    async () => {
      if (!enabled) {
        return undefined;
      }

      const logs: SearchableChatLog[] = [];
      await db.chats.orderBy('date').reverse().each(log => {
        logs.push(toSearchableChatLog(log));
      });
      return logs;
    },
    [enabled],
  );

export const useFilteredChatLogs = (
  logs: SearchableChatLog[] | undefined,
  search: string,
  searchColumn: SearchColumn,
  limit: number,
) =>
  useMemo(
    () => logs && finalFilterLogs(search, searchColumn, limit)(logs),
    [logs, search, searchColumn, limit],
  );

export const getChatLogIdByFileName = (
  file: string,
): Promise<number | undefined> =>
  db.chats
    .where({ file })
    .primaryKeys()
    .then(ids => ids?.[0] as number | undefined);

export const addChatLog = ({
  file,
  char,
  date,
  messages,
}: ChatLog): Promise<number> =>
  db.chats.add({ file, char, date, messages });

export const updateChatLogById = (
  id: number,
  messages: ChatLogMessage[],
): Promise<number> =>
  db.chats.update(id, { messages });

export const deleteChatLogsByChar = (char: string): Promise<number> =>
  db.chats.where('char').equals(char).delete();