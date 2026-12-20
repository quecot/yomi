// The key is the same one Yomi used before sync. A word may have a different
// reading on the next line, or even twice on the same line.
export type Corrections = Record<string, string | null>;
export type ReadingState = { version: number; values: Corrections };
export type ReadingRequest = {
  target: string;
  edits?: Corrections;
  imports?: Corrections;
};

export function readingTarget(id: unknown): id is string {
  // Spotify ID, saved text UUID, or a manually opened LRCLIB record.
  return typeof id === "string" &&
    /^(?:[a-zA-Z0-9]{22}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}|\d{1,16})$/.test(id);
}

export function validCorrection(key: string, value: unknown): boolean {
  if (key.length > 5000 || (value !== null && (
    typeof value !== "string" || !/^[\p{Script=Hiragana}ー]{1,60}$/u.test(value)
  ))) return false;
  try {
    const token = JSON.parse(key);
    if (!Array.isArray(token) || token.length !== 3) return false;
    const [line, index, word] = token;
    return typeof line === "string" && Number.isSafeInteger(index) &&
      index >= 0 && index < line.length &&
      typeof word === "string" && word.length > 0 && line.includes(word) &&
      JSON.stringify(token) === key;
  } catch {
    return false;
  }
}

export function readingRequest(input: unknown): input is ReadingRequest {
  const data = input as ReadingRequest;
  if (!readingTarget(data?.target)) return false;
  for (const part of [data.imports, data.edits]) {
    if (part === undefined) continue;
    if (!part || typeof part !== "object" || Array.isArray(part)) return false;
    if (!Object.entries(part).every(([key, value]) => validCorrection(key, value)))
      return false;
  }
  return true;
}

export function mergeReadings(
  state: ReadingState,
  changes: Pick<ReadingRequest, "imports" | "edits">,
): ReadingState {
  const values = { ...state.values };
  let changed = false;
  // An explicit reset must also win over old local corrections from a device
  // that has never been online since the update.
  for (const [key, value] of Object.entries(changes.imports ?? {})) {
    if (!(key in values)) {
      values[key] = value;
      changed = true;
    }
  }
  for (const [key, value] of Object.entries(changes.edits ?? {})) {
    if (values[key] !== value) {
      values[key] = value;
      changed = true;
    }
  }
  return changed ? { version: state.version + 1, values } : state;
}
