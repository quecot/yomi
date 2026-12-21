type Changes = {
  offset?: number;
  choice?: number | null;
  furigana?: boolean;
  katakana?: boolean;
  effects?: boolean;
  mode?: "some" | "all";
};
export type LyricPreferences = Changes & { version: number };
export type LyricPreferenceRequest = {
  target: string;
  edits?: Changes;
  imports?: Changes & { choice?: number };
};

const songFields = ["offset", "choice"] as const;
const displayFields = ["furigana", "katakana", "effects", "mode"] as const;

export function validLyricOffset(value: unknown): value is number {
  return (
    typeof value === "number" && Math.abs(value) <= 30_000 && value % 100 === 0
  );
}

export function validLyricChoice(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export function lyricTrackTarget(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9]{22}$/.test(value);
}

export function lyricPreferenceTarget(value: unknown): value is string {
  return value === "display" || lyricTrackTarget(value);
}

function validChanges(
  input: unknown,
  target: string | undefined,
  allowReset: boolean,
) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const entries = Object.entries(input);
  if (
    target !== "display" &&
    entries.every(([key, value]) =>
      key === "offset"
        ? validLyricOffset(value)
        : key === "choice" &&
          (validLyricChoice(value) || (allowReset && value === null)),
    )
  )
    return true;
  return (
    (target === undefined || target === "display") &&
    entries.every(([key, value]) =>
      key === "mode"
        ? value === "some" || value === "all"
        : displayFields.some((field) => field === key) &&
          typeof value === "boolean",
    )
  );
}

export function validLyricPreferences(
  input: unknown,
  target?: string,
): input is LyricPreferences {
  if (!input || typeof input !== "object" || Array.isArray(input)) return false;
  const { version, ...values } = input as LyricPreferences;
  return (
    (target === undefined || lyricPreferenceTarget(target)) &&
    Number.isSafeInteger(version) &&
    version >= 0 &&
    validChanges(values, target, true)
  );
}

export function lyricPreferenceRequest(
  input: unknown,
): input is LyricPreferenceRequest {
  const data = input as LyricPreferenceRequest;
  return (
    lyricPreferenceTarget(data?.target) &&
    Object.keys(data).every((key) =>
      ["target", "edits", "imports"].includes(key),
    ) &&
    (data.imports === undefined ||
      validChanges(data.imports, data.target, false)) &&
    (data.edits === undefined || validChanges(data.edits, data.target, true))
  );
}

export function mergeLyricPreferences(
  previous: LyricPreferences,
  { target, edits, imports }: LyricPreferenceRequest,
): LyricPreferences {
  let state = previous;
  for (const key of target === "display" ? displayFields : songFields) {
    const edit = edits?.[key];
    const value =
      edit !== undefined
        ? edit
        : previous[key] !== undefined
          ? previous[key]
          : imports?.[key];
    if (value !== previous[key])
      state = { ...state, [key]: value, version: previous.version + 1 };
  }
  return state;
}
