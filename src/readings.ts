export interface Token {
  surface_form: string;
  reading?: string;
}
export interface Segment {
  text: string;
  reading?: string;
  word?: string;
}
export interface Analyzer {
  tokenize(text: string): Token[];
}

export const hasKanji = (text: string): boolean =>
  /[\p{Script=Han}々〆]/u.test(text);
export function learnedWord(text: string, learned: ReadonlySet<string>) {
  let found = false;
  for (const char of text) {
    if (char === "々" && found) continue;
    if (!hasKanji(char)) continue;
    if (!learned.has(char)) return false;
    found = true;
  }
  return found;
}

export const hiragana = (text: string): string =>
  text.replace(/[ァ-ヶ]/g, (char) =>
    String.fromCharCode(char.charCodeAt(0) - 0x60),
  );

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
      if (reading.startsWith(kana, offset))
        align(index + 1, offset + kana.length, [...result, { text: part }]);
      return;
    }
    for (let end = offset + 1; end <= reading.length; end++) {
      align(index + 1, end, [
        ...result,
        { text: part, reading: reading.slice(offset, end) },
      ]);
      if (steps > 512 || solutions.length > 1) return;
    }
  }
  align(0, 0, []);
  return solutions.length === 1 && steps <= 512
    ? solutions[0]!
    : [{ text, reading }];
}

function futariSegments(
  text: string,
  position: number,
  word: string,
  next?: string,
): Segment[] | undefined {
  if (!/^[二2２](?:人組?)?$/u.test(word)) return;
  const split = word.length === 1;
  const suffix = split ? next : word.slice(1);
  if (
    (suffix !== "人" && suffix !== "人組") ||
    !text.startsWith(suffix, position + 1)
  )
    return;

  const before = text.slice(Math.max(0, position - 2), position);
  if (
    /(?:[\p{Nd}〇零一二三四五六七八九十百千万億兆壱弐参拾廿卅]|同行)$/u.test(
      before,
    )
  )
    return;
  if (/^(?:[三3３]脚|羽織|椀久|称|前)/u.test(text.slice(position + 2))) return;

  const reading = suffix === "人組" ? "りぐみ" : "り";
  return split
    ? [
        { text: word, reading: "ふた" },
        { text: suffix, reading },
      ]
    : [{ text: word, reading: "ふた" + reading }];
}

export function annotate(text: string, analyzer: Analyzer): Segment[] {
  if (!hasKanji(text)) return [{ text }];
  const result: Segment[] = [];
  let cursor = 0;
  const tokens = analyzer.tokenize(text);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]!;
    if (!token.surface_form) continue;
    const position = text.indexOf(token.surface_form, cursor);
    if (position < 0) return [{ text }];
    if (position > cursor) result.push({ text: text.slice(cursor, position) });
    const corrected = futariSegments(
      text,
      position,
      token.surface_form,
      tokens[i + 1]?.surface_form,
    );
    const parts = corrected ?? wordSegments(token.surface_form, token.reading);
    if (corrected) i += corrected.length - 1;
    const word =
      parts.filter((part) => part.reading).length > 1
        ? parts.map((part) => part.text).join("")
        : undefined;
    cursor = position;
    for (const part of parts) {
      if (word && part.reading) part.word = word;
      result.push(part);
      cursor += part.text.length;
    }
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
    analyzer ??= load().catch((error) => {
      analyzer = undefined;
      throw error;
    });
    const result = annotate(text, await analyzer);
    cache.set(text, result);
    if (cache.size > limit) cache.delete(cache.keys().next().value!);
    return result;
  };
}
