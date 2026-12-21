import { expect, test } from "bun:test";
import { readingSync } from "./src/reading-sync";
import type { ReadingRequest, ReadingState } from "./src/reading-state";
import { memoryStorage, waitUntil, withGlobals } from "./test-helpers/globals";

const target = "z".repeat(22);

test("readingSync batches multibyte kanji edits under the 18,000 budget and 100 kB payload limit", async () => {
  const storage = memoryStorage();
  const requests: ReadingRequest[] = [];
  const payloadSizes: number[] = [];
  const server: ReadingState = { version: 0, values: {} };
  const encoder = new TextEncoder();

  await withGlobals(
    {
      window: {
        setTimeout: () => 1,
        clearTimeout: () => {},
      },
    },
    async () => {
      const sync = readingSync(
        storage,
        async (request) => {
          requests.push(request);
          payloadSizes.push(encoder.encode(JSON.stringify(request)).byteLength);
          server.version++;
          server.values = { ...server.values, ...request.edits };
          return { version: server.version, values: { ...server.values } };
        },
        () => {},
        () => {},
      );

      const line = "漢字".repeat(15);
      const total = 450;
      const seeded: Record<string, string> = {};
      for (let i = 0; i < total; i++) {
        const prefix = String(i).padStart(4, "0");
        const text = `${prefix}${line}`;
        const key = JSON.stringify([text, 4, "漢"]);
        seeded[key] = "あ".repeat(18);
      }
      storage.setItem(
        "reading-sync:" + target,
        JSON.stringify({ version: 0, values: {}, imports: {}, edits: seeded }),
      );

      sync.resume();
      await waitUntil(() => requests.length >= 2);
      await waitUntil(() => Object.keys(server.values).length === total);

      expect(requests.length).toBeGreaterThan(1);
      for (const bytes of payloadSizes) {
        expect(bytes).toBeLessThan(100_000);
      }
    },
  );
});

test("readingSync reports 413 without scheduling a retry timer", async () => {
  const storage = memoryStorage();
  const notices: string[] = [];
  let timers = 0;
  const key = JSON.stringify(["空色", 0, "空"]);

  await withGlobals(
    {
      window: {
        setTimeout: () => {
          timers++;
          return timers;
        },
        clearTimeout: () => {},
      },
    },
    async () => {
      const sync = readingSync(
        storage,
        async () => {
          throw new Error("413");
        },
        () => {},
        (message) => notices.push(message),
      );
      expect(sync.edit(target, key, "くう")).toBe(true);
      await waitUntil(() => notices.length === 1);
      expect(notices[0]).toContain("límite");
      expect(timers).toBe(0);
    },
  );
});
