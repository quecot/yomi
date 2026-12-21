import { expect, test } from "bun:test";
import { withGlobals } from "./test-helpers/globals";
import { syncWaniKani, validWaniKaniRequest, waniKaniView } from "./wanikani";

const page = (
  data: unknown[],
  total_count = data.length,
  next_url: string | null = null,
) => Response.json({ data, total_count, pages: { next_url } });
const item = (subject_id: number, srs_stage: number) => ({
  data: { subject_id, srs_stage, hidden: false },
});
const initial = { enabled: true, token: "fixture" };

test("daily refresh includes Guru through Burned, handles pagination and removes demotions", async () => {
  const requests: string[] = [];
  const next = "https://api.wanikani.com/v2/assignments?page_after_id=10";
  const responses = [
    page([item(1, 5), item(2, 4)], 3, next),
    page([item(3, 9)], 3),
    page([
      { id: 1, data: { characters: "音" } },
      { id: 3, data: { characters: "空" } },
    ]),
    page([item(1, 4), item(3, 9)]),
  ];
  await withGlobals(
    {
      fetch: async (url: string) => {
        requests.push(url);
        return responses.shift()!;
      },
    },
    async () => {
      const account = (await syncWaniKani(undefined, initial))!;
      expect(waniKaniView(account).learned).toBe("音空");
      expect(account.next - Date.now()).toBeGreaterThan(86390000);
      expect(requests[0]).toContain("subject_types=kanji");
      expect(requests[1]).toBe(next);
      expect(requests[2]).toEndWith("ids=1,3");
      expect(await syncWaniKani(account, {})).toBe(account);
      expect(requests).toHaveLength(3);
      const refreshed = await syncWaniKani({ ...account, next: 0 }, {});
      expect(waniKaniView(refreshed).learned).toBe("空");
      expect(requests).toHaveLength(4);
    },
  );
});

test("WaniKani rejects redirects before sending the token to another origin", async () => {
  const requests: Request[] = [];
  await withGlobals(
    {
      fetch: async (url: string, init: RequestInit) => {
        requests.push(new Request(url, init));
        return Response.redirect("https://example.org/", 302);
      },
    },
    async () => {
      await expect(syncWaniKani(undefined, initial)).rejects.toThrow();
      expect(requests).toHaveLength(1);
      expect(requests[0].redirect).toBe("manual");
    },
  );
});

test("failed refreshes preserve the last complete progress and never forward tokens to another origin", async () => {
  const prior = { ...initial, next: 0, kanji: { 1: "水" } };
  const responses = [
    page([item(1, 5)], 2, "https://example.org/"),
    new Response(null, { status: 429 }),
    new Response(null, { status: 401 }),
  ];
  await withGlobals({ fetch: async () => responses.shift()! }, async () => {
    for (let i = 0; i < 2; i++) {
      const cached = await syncWaniKani(prior, {});
      expect(waniKaniView(cached).learned).toBe("水");
      expect(waniKaniView(cached).retrying).toBe(true);
      expect(cached!.next).toBeGreaterThan(Date.now());
    }
    expect(await syncWaniKani(prior, {})).toBeUndefined();
  });
  for (const bad of [
    null,
    [],
    { enabled: 1 },
    { token: "bad" },
    { ...initial, token: "a\nb" },
    { learned: "水" },
  ])
    expect(validWaniKaniRequest(bad)).toBe(false);
});

test("only an explicit disconnect forgets the saved token without refreshing WaniKani", async () => {
  const account = { ...initial, next: 0, kanji: { 1: "水" } };
  let reads = 0;
  await withGlobals(
    {
      fetch: async () => {
        reads++;
        throw Error();
      },
    },
    async () => {
      expect(validWaniKaniRequest({ disconnect: true })).toBe(true);
      for (const invalid of [
        { disconnect: false },
        { disconnect: true, ...initial },
        { disconnect: true, enabled: false },
        { disconnect: "true" },
      ])
        expect(validWaniKaniRequest(invalid)).toBe(false);
      const paused = await syncWaniKani(account, { enabled: false });
      expect(waniKaniView(paused).connected).toBe(true);
      expect(waniKaniView(paused).learned).toBeNull();
      for (const previous of [account, paused, undefined])
        expect(
          await syncWaniKani(previous, { disconnect: true }),
        ).toBeUndefined();
      expect(reads).toBe(0);
    },
  );
});
