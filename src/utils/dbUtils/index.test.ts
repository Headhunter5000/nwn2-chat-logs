import db from '../../config/db';
import type { ChatLog } from '../../types/ChatLog';
import {
  addChatLog,
  deleteChatLogsByChar,
  getChatLogIdByFileName,
  updateChatLogById,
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
  beforeEach(() => db.chats.clear());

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
});
