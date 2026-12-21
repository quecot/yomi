import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

test("service worker never calls Cache Storage on navigation, offline fallback, or API requests", async () => {
  const script = await Bun.file(new URL("./sw.js", import.meta.url)).text();
  const handlers = new Map<string, (event: any) => void>();
  let cacheOpens = 0;
  let cachePuts = 0;
  const mockCaches = {
    async open() {
      cacheOpens++;
      return {
        async put() {
          cachePuts++;
        },
      };
    },
  };
  const selfMock = {
    addEventListener(type: string, handler: (event: any) => void) {
      handlers.set(type, handler);
    },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  const mockFetch = async () => new Response("ok", { status: 200 });

  new Function("self", "fetch", "caches", "accessScript", script)(
    selfMock,
    mockFetch,
    mockCaches,
    "",
  );

  let responded: Promise<Response> | undefined;
  handlers.get("fetch")?.({
    request: { mode: "navigate", url: "https://yomi.example.com/" },
    respondWith(res: Promise<Response>) {
      responded = res;
    },
  });
  expect((await responded)?.status).toBe(200);

  let apiResponded = false;
  handlers.get("fetch")?.({
    request: { mode: "cors", url: "https://yomi.example.com/api/now" },
    respondWith() {
      apiResponded = true;
    },
  });
  expect(apiResponded).toBe(false);
  expect(cacheOpens).toBe(0);
  expect(cachePuts).toBe(0);

  const offlineHandlers = new Map<string, (event: any) => void>();
  const offlineSelf = {
    addEventListener(type: string, handler: (event: any) => void) {
      offlineHandlers.set(type, handler);
    },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  const failingFetch = async () => {
    throw new TypeError("offline");
  };
  new Function("self", "fetch", "caches", "accessScript", script)(
    offlineSelf,
    failingFetch,
    mockCaches,
    "",
  );
  let offlineResponse: Promise<Response> | undefined;
  offlineHandlers.get("fetch")?.({
    request: { mode: "navigate", url: "https://yomi.example.com/" },
    respondWith(res: Promise<Response>) {
      offlineResponse = res;
    },
  });
  const fallback = await offlineResponse;
  expect(fallback?.status).toBe(200);
  expect(fallback?.headers.get("content-type")).toContain("text/html");
  expect(await fallback?.text()).toContain("Sin conexión");
  expect(cacheOpens).toBe(0);
  expect(cachePuts).toBe(0);
});

test("built mobile public/LICENSE.txt matches root LICENSE when public/ exists", async () => {
  const publicDir = resolve(import.meta.dir, "public");
  if (!existsSync(publicDir)) return;
  const publicLicense = resolve(publicDir, "LICENSE.txt");
  expect(existsSync(publicLicense)).toBe(true);
  const rootLicense = resolve(import.meta.dir, "../LICENSE");
  expect(await Bun.file(publicLicense).text()).toBe(
    await Bun.file(rootLicense).text(),
  );
});
