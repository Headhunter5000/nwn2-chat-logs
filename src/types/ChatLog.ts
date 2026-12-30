export interface ChatLogMessage {
  id: string;
  time: string;
  user?: string;
  char?: string;
  type: string;
  message: string;
  plainMessage: string;
}

export interface ChatLog {
  id?: number;
  file: string;
  char: string;
  date: string;
  messages: ChatLogMessage[];
}

export interface FormattedChatLogMessage extends ChatLogMessage {
  formattedChar?: string;
  formattedMessage: string;
}

export interface FormattedChatLog extends ChatLog {
  messages: FormattedChatLogMessage[];
}

export interface SearchableChatLogMessage {
  id: string;
  time: string;
  char?: string;
  type: string;
  plainMessage: string;
}

export interface SearchableChatLog {
  id?: number;
  char: string;
  date: string;
  messages: SearchableChatLogMessage[];
}