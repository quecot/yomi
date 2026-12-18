export interface Token { surface_form: string; reading?: string }
export interface Segment { text: string; reading?: string }
export interface Analyzer { tokenize(text: string): Token[] }

export const hasKanji = (text: string): boolean => /[\p{Script=Han}々〆]/u.test(text);
export const hiragana = (text: string): string => text.replace(/[ァ-ヶ]/g, char =>
  String.fromCharCode(char.charCodeAt(0) - 0x60));

/** Find a unique alignment of kana anchors; ambiguous ateji stays a whole-word ruby. */
export function wordSegments(text: string, rawReading?: string): Segment[] {
  if (!hasKanji(text) || !rawReading || rawReading === "*") return [{ text }];
  const reading = hiragana(rawReading);
  if (!/^[\p{Script=Hiragana}ー]+$/u.test(reading)) return [{ text }];
  const parts = text.match(/[\p{Script=Han}々〆]+|[^\p{Script=Han}々〆]+/gu)!;
  const solutions: Segment[][] = [];
  let steps = 0;
  function align(index: number, offset: number, result: Segment[]): void {
    if (++steps > 512 || solutions.length > 1) return;
    if (index === parts.length) {
      if (offset === reading.length) solutions.push(result);
      return;
    }
    const part = parts[index]!;
    if (!hasKanji(part)) {
      const kana = hiragana(part);
      if (reading.startsWith(kana, offset)) align(index + 1, offset + kana.length, [...result, { text: part }]);
      return;
    }
    for (let end = offset + 1; end <= reading.length; end++) {
      align(index + 1, end, [...result, { text: part, reading: reading.slice(offset, end) }]);
      if (steps > 512 || solutions.length > 1) return;
    }
  }
  align(0, 0, []);
  return solutions.length === 1 && steps <= 512 ? solutions[0]! : [{ text, reading }];
}

export function annotate(text: string, analyzer: Analyzer): Segment[] {
  if (!hasKanji(text)) return [{ text }];
  const result: Segment[] = [];
  let cursor = 0;
  for (const token of analyzer.tokenize(text)) {
    if (!token.surface_form) continue;
    const position = text.indexOf(token.surface_form, cursor);
    // Never substitute normalized dictionary forms for the actual lyric text.
    if (position < 0) return [{ text }];
    if (position > cursor) result.push({ text: text.slice(cursor, position) });
    result.push(...wordSegments(token.surface_form, token.reading));
    cursor = position + token.surface_form.length;
  }
  if (cursor < text.length) result.push({ text: text.slice(cursor) });
  return result;
}

export function createConverter(load: () => Promise<Analyzer>, limit = 500) {
  const cache = new Map<string, Segment[]>();
  let analyzer: Promise<Analyzer> | undefined;
  return async (text: string): Promise<Segment[]> => {
    if (!hasKanji(text)) return [{ text }];
    const existing = cache.get(text);
    if (existing) {
      cache.delete(text);
      cache.set(text, existing);
      return existing;
    }
    analyzer ??= load().catch(error => { analyzer = undefined; throw error; });
    const result = annotate(text, await analyzer);
    cache.set(text, result);
    if (cache.size > limit) cache.delete(cache.keys().next().value!);
    return result;
  };
}
