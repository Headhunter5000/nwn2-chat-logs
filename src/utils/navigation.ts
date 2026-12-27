export const buildCharacterUrl = (char: string, date?: string, index?: number) =>
  `/characters/${char}${date ? `/${date}` : ''}${date && typeof index === 'number' && index >= 0 ? `/${index}` : ''}`;
