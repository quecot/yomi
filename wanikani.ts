const base = "https://api.wanikani.com/v2/";
const day = 86400000;

export type WaniKaniRequest = {
  enabled?: boolean;
  token?: string;
  disconnect?: true;
};
export type WaniKaniAccount = {
  token: string;
  enabled: boolean;
  kanji: Record<number, string>;
  next: number;
  retrying?: boolean;
};

export function validWaniKaniRequest(value: unknown): value is WaniKaniRequest {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const { enabled, token, disconnect } = value as WaniKaniRequest;
  if (disconnect === true) return Object.keys(value).length === 1;
  return (
    Object.keys(value).every((key) => key === "enabled" || key === "token") &&
    (enabled === undefined || typeof enabled === "boolean") &&
    (token === undefined ||
      (enabled === true &&
        typeof token === "string" &&
        /^[\x21-\x7e]{1,256}$/.test(token)))
  );
}

type Assignment = {
  data: { subject_id: number; srs_stage: number; hidden: boolean };
};
type Subject = { id: number; data: { characters: string } };
type Page<T> = {
  data: T[];
  pages: { next_url: string | null };
  total_count: number;
};

class InvalidToken extends Error {}

async function collect<T>(path: string, token: string, signal: AbortSignal) {
  const items: T[] = [];
  let url: string | null = base + path;
  while (url) {
    if (!url.startsWith(base)) throw Error();
    const response = await fetch(url, {
      headers: {
        Authorization: "Bearer " + token,
        "Wanikani-Revision": "20170710",
      },
      redirect: "manual",
      signal,
    });
    if (response.status === 401) throw new InvalidToken();
    if (!response.ok) throw Error();
    const page: Page<T> = await response.json();
    items.push(...page.data);
    url = page.pages.next_url;
    if (!url && items.length !== page.total_count) throw Error();
  }
  return items;
}

async function progress(token: string, prior: Record<number, string>) {
  const signal = AbortSignal.timeout(30000);
  const assignments = await collect<Assignment>(
    "assignments?subject_types=kanji&hidden=false&srs_stages=5,6,7,8,9",
    token,
    signal,
  );
  const learned: Record<number, string> = {};
  const missing = new Set<number>();
  for (const { data } of assignments) {
    if (data.hidden || data.srs_stage < 5) continue;
    const id = data.subject_id;
    if (!Number.isSafeInteger(id)) throw Error();
    if (prior[id]) learned[id] = prior[id];
    else missing.add(id);
  }
  const ids = [...missing];
  for (let i = 0; i < ids.length; i += 250) {
    const subjects = await collect<Subject>(
      "subjects?types=kanji&ids=" + ids.slice(i, i + 250).join(","),
      token,
      signal,
    );
    for (const { id, data } of subjects) {
      if (!missing.delete(id) || !/^\p{Script=Han}$/u.test(data.characters))
        throw Error();
      learned[id] = data.characters;
    }
  }
  if (missing.size) throw Error();
  return learned;
}

export async function syncWaniKani(
  previous: WaniKaniAccount | undefined,
  request: WaniKaniRequest,
) {
  if (request.disconnect) return;
  const token = request.token ?? previous?.token;
  if (!token) return;
  const enabled = request.enabled ?? previous?.enabled ?? false;
  if (previous && !request.token && (!enabled || Date.now() < previous.next))
    return previous.enabled === enabled ? previous : { ...previous, enabled };
  try {
    const kanji = await progress(token, previous?.kanji ?? {});
    return { token, enabled, kanji, next: Date.now() + day };
  } catch (error) {
    if (error instanceof InvalidToken) return;
    if (!previous || request.token) throw error;
    return { ...previous, enabled, next: Date.now() + 3600000, retrying: true };
  }
}

export function waniKaniView(account?: WaniKaniAccount, revoked = false) {
  return {
    connected: !!account,
    revoked,
    learned: account?.enabled ? Object.values(account.kanji).join("") : null,
    retrying: !!account?.enabled && !!account.retrying,
    refreshIn: account?.enabled ? Math.max(0, account.next - Date.now()) : day,
  };
}
