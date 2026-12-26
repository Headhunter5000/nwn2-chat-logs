const ANY_CHAR_PATTERN = '[\\s\\S]'; // Any character, including line breaks.
const TIME_VALUE_PATTERN = '\\d{2}:\\d{2}'; // Two digits, colon, two digits.

const TIME_PATTERN = `\\[(${TIME_VALUE_PATTERN})\\]`; // Matches [HH:MM] and captures the time.
const USER_NAME_PATTERN = '(?:\\[([^\\]]+)\\])?'; // Optional [User] with captured name.
const CHAR_NAME_PATTERN = '([^\\[\\r\\n]*(?: \\[SL\\])?)?'; // Name without brackets, optional [SL] suffix.
const TYPE_PATTERN = '\\[(Dialog|Talk|Tell|ServerTell)\\]'; // Captured Dialog, Talk, Tell, or ServerTell.
const MESSAGE_PATTERN = `(${ANY_CHAR_PATTERN}*?)`; // Lazy message capture, including newlines.

const LINE_BREAK_PATTERN = '(?:\\r\\n|\\r|\\n)?'; // Optional CRLF, CR, or LF line break.
const END_OF_TEXT_PATTERN = `(?!${ANY_CHAR_PATTERN})`; // Asserts the absolute end of text.
const NEXT_ENTRY_OR_END_PATTERN = `(?=^\\[${TIME_VALUE_PATTERN}\\]|${END_OF_TEXT_PATTERN})`; // Next entry or text end.

const CHAT_LOG_PATTERN_STRING =
  `${TIME_PATTERN}\\s*`+
  `${USER_NAME_PATTERN}\\s*`+
  `${CHAR_NAME_PATTERN}:\\s*`+
  `${TYPE_PATTERN}\\s*`+
  MESSAGE_PATTERN+
  LINE_BREAK_PATTERN+
  NEXT_ENTRY_OR_END_PATTERN;

const CHAT_LOG_PATTERN = new RegExp(CHAT_LOG_PATTERN_STRING, 'gmi');

export default CHAT_LOG_PATTERN;
