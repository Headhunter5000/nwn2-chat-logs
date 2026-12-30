import type {
  ChatLog,
  SearchableChatLog,
  SearchableChatLogMessage,
} from '../../types/ChatLog';

export const toSearchableMessages = (
  messages: ChatLog['messages'],
): SearchableChatLogMessage[] =>
  messages.map(({ id, time, char, type, plainMessage }) => ({
    id,
    time,
    char,
    type,
    plainMessage,
  }));

export const toSearchableChatLog = ({
  id,
  char,
  date,
  messages,
}: ChatLog): SearchableChatLog => ({
  id,
  char,
  date,
  messages: toSearchableMessages(messages),
});
