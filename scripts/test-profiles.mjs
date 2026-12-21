import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { origin, passportEdition as edition } from "../generated/site.ts";

const require = createRequire(import.meta.url);
const { Miniflare, Response, convertV4MiniflareOptions } = createRequire(
  require.resolve("wrangler"),
)("miniflare");
const temp = mkdtempSync(join(tmpdir(), "yomi-profiles-"));
const ownerKey = randomBytes(24).toString("base64url");
const guestKey = randomBytes(24).toString("base64url");
const client = "f".repeat(32);
const track = { first: "a".repeat(22), second: "b".repeat(22) };
const preferred = {
  id: 702,
  trackName: "Second",
  artistName: "Test",
  albumName: "Album",
  duration: 150,
  instrumental: false,
  syncedLyrics: "[00:01.00]Chosen",
  plainLyrics: "Chosen",
};
const commands = [],
  exchanges = [];
let kanjiReads = 0;
let allowed = true;
let tokenStatus = 200,
  playbackReads = 0;
let delayedCommand,
  rotateTokens = false;
let guestPlayback;
const json = (value) =>
  new Response(JSON.stringify(value), {
    headers: { "Content-Type": "application/json" },
  });

async function provider(req) {
  const url = new URL(req.url);
  if (url.origin === "https://api.wanikani.com") {
    assert.equal(req.headers.get("authorization"), "Bearer test-kanji");
    assert.equal(req.method, "GET");
    kanjiReads++;
    const data =
      url.pathname === "/v2/assignments"
        ? [{ data: { subject_id: 42, srs_stage: 5, hidden: false } }]
        : [{ id: 42, data: { characters: "音" } }];
    return json({ data, pages: { next_url: null }, total_count: 1 });
  }
  if (url.origin === "https://lrclib.net") {
    assert.equal(req.method, "GET");
    if (url.pathname === "/api/search")
      return json([
        {
          ...preferred,
          id: 701,
          syncedLyrics: "[00:01.00]Other",
          plainLyrics: "Other",
        },
      ]);
    if (url.pathname === "/api/get/" + preferred.id) return json(preferred);
    if (url.pathname === "/api/get/704") return json(preferred);
    assert.equal(url.pathname, "/api/get/703");
    return new Response(null, { status: 404 });
  }
  if (url.href === "https://accounts.spotify.com/api/token") {
    const data = new URLSearchParams(await req.text());
    assert.equal(data.get("client_id"), client);
    if (data.get("grant_type") === "refresh_token") {
      const who = data.get("refresh_token").replace(/^new-/, "");
      assert.ok(Object.hasOwn(track, who));
      if (tokenStatus === 200 && rotateTokens)
        return json({
          access_token: "new-" + who,
          refresh_token: "new-" + who,
          expires_in: 3600,
        });
      if (tokenStatus === 200)
        return json({ access_token: who, expires_in: 3600 });
      return new Response(
        JSON.stringify({
          error:
            tokenStatus === 400 ? "invalid_grant" : "temporarily_unavailable",
        }),
        { status: tokenStatus },
      );
    }
    assert.equal(data.get("redirect_uri"), origin + "/callback");
    assert.ok(data.get("code_verifier"));
    const who = data.get("code");
    assert.ok(Object.hasOwn(track, who));
    exchanges.push(who);
    return json({
      access_token: who,
      refresh_token: who,
      scope: "user-read-currently-playing user-modify-playback-state",
      expires_in: 3600,
    });
  }
  assert.equal(url.origin, "https://api.spotify.com");
  playbackReads++;
  const who = req.headers.get("authorization").replace(/^Bearer (new-)?/, "");
  assert.ok(Object.hasOwn(track, who));
  if (!allowed && who === "second") return new Response(null, { status: 403 });
  if (url.pathname === "/v1/me/player/currently-playing")
    return json({
      currently_playing_type: "track",
      progress_ms: 12000,
      is_playing: true,
      item: {
        id: track[who],
        name: who,
        artists: [{ name: "Test" }],
        duration_ms: 150000,
      },
      ...(who === "second" && guestPlayback ? await guestPlayback() : {}),
    });
  commands.push([who, url.pathname]);
  if (delayedCommand) return delayedCommand;
  return new Response(null, { status: 204 });
}
const clockedWorker = () => `
  let timeShift = 0;
  class Date extends globalThis.Date {
    static now() { return globalThis.Date.now() + timeShift; }
  }
  ${readFileSync(join(temp, "worker.js"), "utf8")}
  export class FixturePlayer extends Player {
    async fetch(req) {
      if (new URL(req.url).hostname !== "test-clock.invalid") return super.fetch(req);
      const { advance, fire, legacy } = await req.json();
      const storage = this.ctx.storage;
      if (legacy) {
        storage.sql.exec("CREATE TABLE IF NOT EXISTS passport_99 (ticket TEXT)");
        storage.sql.exec("INSERT INTO passport_99 VALUES ('legacy ticket')");
        storage.kv.put("ai-budget", {day:1,ms:1100});
      }
      timeShift += advance;
      if (fire) {
        await storage.deleteAlarm();
        await this.alarm();
      }
      const legacyTable = storage.sql.exec("SELECT 1 FROM sqlite_master WHERE name='passport_99'").toArray();
      return Response.json({
        now: Date.now(), next: await storage.getAlarm(),
        eraseAfter: storage.kv.get("erase-after"),
        hasToken: !!storage.kv.get("connection"),
        rotated: storage.kv.get("connection")?.refresh.startsWith("new-"),
        hasPendingLogin: !!storage.kv.get("oauth"),
        budget: storage.kv.get("ai-budget"),
        tickets: legacyTable.length ? storage.sql.exec("SELECT COUNT(*) AS count FROM passport_99").one().count : 0,
      });
    }
  }
`;
async function clock(mf, name, advance = 0, fire = false, legacy = false) {
  const ns = await mf.getDurableObjectNamespace("PLAYER");
  const actor = ns.get(ns.idFromName(name));
  const res = await actor.fetch("https://test-clock.invalid/", {
    method: "POST",
    body: JSON.stringify({ advance, fire, legacy }),
  });
  return res.json();
}
function runtime(secret, resourcePersistencePath) {
  return new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      script: clockedWorker(),
      resourcePersistencePath,
      compatibilityDate: "2026-10-19",
      bindings: {
        PASSWORD: ownerKey,
        ...(secret && { GUEST_PASSWORD: secret }),
      },
      durableObjects: {
        PLAYER: { className: "FixturePlayer", useSQLite: true },
      },
      serviceBindings: {
        ASSETS(req) {
          const path = new URL(req.url).pathname;
          assert.ok(
            ["/login.html", "/index.html", "/privacy.html"].includes(path),
          );
          return new Response(readFileSync("dist" + path), {
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        },
      },
      outboundService: provider,
      cf: false,
    }),
  );
}
const form = (data) => new URLSearchParams(data);
function request(mf, path, cookie = "", data, headers = {}) {
  const post = data !== undefined;
  const body = !post
    ? undefined
    : data instanceof URLSearchParams
      ? data
      : JSON.stringify(data);
  return mf.dispatchFetch(origin + path, {
    method: post ? "POST" : "GET",
    redirect: "manual",
    headers: {
      Cookie: cookie,
      Origin: origin,
      ...(post && {
        "Content-Length": String(Buffer.byteLength(body.toString())),
      }),
      ...(post &&
        !(body instanceof URLSearchParams) && {
          "Content-Type": "application/json",
        }),
      ...headers,
    },
    body,
  });
}
function cookie(r, name = "__Host-yomi") {
  const value = r.headers.getSetCookie().find((s) => s.startsWith(name + "="));
  assert.match(value, /Secure; HttpOnly; SameSite=Lax; Path=\//);
  return value.split(";")[0];
}
const location = (r) => r.headers.get("location");
const login = (mf, password, jar) =>
  request(mf, "/login", jar, form({ password }));
function api(mf, jar, guest = false, epoch = 0) {
  return async (path, data) => {
    const params = [guest && "view=guest", epoch && "epoch=" + epoch].filter(
      Boolean,
    );
    const url =
      "/api/" +
      path +
      (params.length
        ? (path.includes("?") ? "&" : "?") + params.join("&")
        : "");
    const r = await request(mf, url, jar, data);
    assert.equal(r.status, 200, path + " failed with " + r.status);
    return r.json();
  };
}

async function preferences(call, target) {
  return (await call("song", { target, withStatus: true })).lyricPreferences;
}

async function test(mf) {
  assert.match(await (await request(mf, "/")).text(), /id="pass"/);
  assert.equal((await request(mf, "/api/library?view=guest")).status, 401);
  const notice = await request(mf, "/privacy");
  assert.equal(notice.status, 200);
  assert.match(await notice.text(), /Política de privacidad/);
  assert.equal(notice.headers.get("set-cookie"), null);
  assert.equal(location(await login(mf, "wrong")), "/#clave");
  const owner = cookie(await login(mf, ownerKey));
  const guest = cookie(await login(mf, guestKey));
  const another = cookie(await login(mf, guestKey));
  assert.notEqual(guest, another);
  assert.doesNotMatch(
    await (await request(mf, "/", owner)).text(),
    /data-profile/,
  );
  assert.match(
    await (await request(mf, "/", guest)).text(),
    /<html[^>]*data-profile="guest"/,
  );
  assert.equal((await request(mf, "/api/library", guest)).status, 401);
  assert.equal(
    (await request(mf, "/api/library?view=guest", owner)).status,
    401,
  );
  assert.equal(
    (await request(mf, "/api/library", guest.replace("=g.", "=o."))).status,
    401,
  );
  assert.equal(
    (await request(mf, "/api/save", guest, { title: "stale", plain: "old" }))
      .status,
    401,
  );
  assert.equal(
    (
      await request(mf, "/api/connect", owner, form({ client }), {
        Origin: "https://wrong.invalid",
      })
    ).status,
    403,
  );

  const exp = String(Date.now() + 600000);
  const legacy =
    "__Host-yomi=" +
    exp +
    "." +
    createHmac("sha256", ownerKey)
      .update("yomi-session:" + exp)
      .digest("base64url");
  const first = api(mf, owner);
  const second = api(mf, guest, true);
  const secondDevice = api(mf, another, true);
  const filtered = await second("wanikani", {
    enabled: true,
    token: "test-kanji",
  });
  assert.equal(filtered.learned, "音");
  assert.equal(JSON.stringify(filtered).includes("test-kanji"), false);
  assert.equal((await first("wanikani", {})).connected, false);
  assert.equal((await secondDevice("wanikani", {})).learned, "音");
  assert.equal((await second("wanikani", { enabled: false })).learned, null);
  assert.equal(
    (await secondDevice("wanikani", { enabled: true })).learned,
    "音",
  );
  assert.equal(kanjiReads, 2);
  const target = track.first;
  const recording = track.second;
  const ownerPrefs = await first("lyric-preferences", {
    target: recording,
    edits: { offset: -30000, choice: preferred.id },
  });
  assert.ok(ownerPrefs.version > 0);
  assert.equal(ownerPrefs.offset, -30000);
  assert.equal(ownerPrefs.choice, preferred.id);
  assert.deepEqual(await preferences(second, recording), { version: 0 });
  const imported = await second("lyric-preferences", {
    target: recording,
    imports: { offset: 30000, choice: 701 },
  });
  assert.equal(imported.offset, 30000);
  assert.equal(imported.choice, 701);
  assert.deepEqual(await preferences(secondDevice, recording), imported);
  assert.deepEqual(await preferences(first, recording), ownerPrefs);
  assert.deepEqual(await preferences(second, target), { version: 0 });
  for (const data of [
    { target: "bad", edits: { offset: 100 } },
    { target, edits: { offset: 150 } },
    { target, edits: { offset: -30100 } },
    { target, imports: { offset: 30100 } },
    { target, edits: { offset: 100, choice: 0 } },
    { target, imports: { choice: -1 } },
    { target, edits: { choice: 1.5 } },
    { target, edits: { offset: 100, furigana: false } },
    { target: "display", imports: { mode: "some", choice: 701 } },
  ])
    assert.equal(
      (await request(mf, "/api/lyric-preferences", owner, data)).status,
      400,
    );
  assert.deepEqual(await preferences(first, target), { version: 0 });
  const key = JSON.stringify(["二人", 0, "二人"]);
  const entry = {
    id: "chick",
    look: 0,
    at: Date.now(),
    zone: 0,
    side: "left",
    season: "winter",
    track: target,
    title: "First",
    artist: "Test",
  };
  const manual = await first("save", { title: "First", plain: "二人", target });
  await first("readings", { target, edits: { [key]: "ふたり" } });
  await first("season", { target, season: "winter" });
  await first("passport", { since: 0, entries: [entry], edition });
  assert.equal((await api(mf, legacy)("library"))[0].id, manual.id);
  assert.deepEqual(await second("library"), []);
  assert.equal(await second("song", { id: manual.id }), null);
  assert.deepEqual((await second("readings", { target })).values, {});
  assert.deepEqual(
    (await second("passport", { since: 0, entries: [], edition })).entries,
    [],
  );
  assert.equal(
    (await second("song", { target, withStatus: true })).seasonOverride,
    null,
  );
  const selected = await second("lyric-preferences", {
    target,
    edits: { offset: 400, choice: 701 },
  });
  await second("save", { title: "Second", plain: "guest", target });
  const linked = await preferences(secondDevice, target);
  assert.ok(linked.version > selected.version);
  assert.equal(linked.choice, null);
  assert.equal(linked.offset, 400);
  await second("instrumental", { target, instrumental: true });
  assert.equal(
    (await first("song", { target, withStatus: true })).saved.plain,
    "二人",
  );
  assert.equal((await first("library"))[0].title, "First");
  assert.equal(
    (await secondDevice("library?since=0")).entries[0].title,
    "Second",
  );
  console.log(
    "✓ Existing session, separate libraries, passports, preferences and corrections",
  );

  async function connect(jar, isGuest, epoch = 0) {
    const endpoint = new URL("/api/connect", origin);
    if (isGuest) endpoint.searchParams.set("view", "guest");
    if (epoch) endpoint.searchParams.set("epoch", String(epoch));
    const r = await request(
      mf,
      endpoint.pathname + endpoint.search,
      jar,
      form({ client: isGuest ? "d".repeat(32) : client }),
    );
    assert.equal(r.status, 303);
    const url = new URL(location(r));
    assert.equal(url.origin, "https://accounts.spotify.com");
    assert.equal(url.searchParams.get("client_id"), client);
    assert.equal(url.searchParams.get("redirect_uri"), origin + "/callback");
    assert.equal(url.searchParams.get("code_challenge_method"), "S256");
    return (
      "/callback?state=" +
      url.searchParams.get("state") +
      "&code=" +
      (isGuest ? "second" : "first")
    );
  }
  const wrongClient = await request(
    mf,
    "/api/connect?view=guest",
    guest,
    form({ client }),
  );
  assert.equal(location(wrongClient), "/?error=client");
  const ownerReturn = await connect(owner, false);
  assert.equal(
    location(await request(mf, ownerReturn, guest)),
    "/?error=spotify",
  );
  assert.equal(location(await request(mf, ownerReturn, owner)), "/?spotify=ok");
  assert.equal(
    location(await request(mf, ownerReturn, owner)),
    "/?error=spotify",
  );
  const guestReturn = await connect(guest, true);
  assert.equal(
    location(await request(mf, guestReturn, owner)),
    "/?error=spotify",
  );
  assert.equal(
    location(await request(mf, guestReturn, another)),
    "/?error=spotify",
  );
  const handoff = cookie(await request(mf, guestReturn), "__Host-yomi-return");
  assert.deepEqual(exchanges, ["first"]);
  assert.equal(location(await login(mf, ownerKey, handoff)), "/?error=spotify");
  assert.equal(location(await login(mf, guestKey, handoff)), "/?spotify=ok");
  assert.equal(location(await login(mf, guestKey, handoff)), "/?error=spotify");
  assert.deepEqual(exchanges, ["first", "second"]);
  assert.equal((await first("now")).song.id, track.first);
  assert.equal((await second("now")).song.id, track.second);
  assert.equal(
    (await second("control", { action: "pause", id: track.first })).status,
    409,
  );
  assert.equal(
    (await second("control", { action: "pause", id: track.second })).status,
    204,
  );
  assert.deepEqual(commands, [["second", "/v1/me/player/pause"]]);
  console.log(
    "✓ Account-bound Spotify consent, Safari handoff, replay protection and playback",
  );

  async function open(jar, guest) {
    const r = await request(
      mf,
      "/api/live" + (guest ? "?view=guest" : ""),
      jar,
      undefined,
      { Upgrade: "websocket" },
    );
    assert.equal(r.status, 101);
    const socket = r.webSocket;
    socket.accept();
    const events = [];
    socket.addEventListener("message", (e) => events.push(JSON.parse(e.data)));
    return { socket, events };
  }
  assert.equal(
    (
      await request(mf, "/api/live", owner, undefined, {
        Upgrade: "websocket",
        Origin: "https://wrong.invalid",
      })
    ).status,
    403,
  );
  const a = await open(owner, false);
  const b = await open(guest, true);
  const c = await open(another, true);
  async function until(predicate) {
    for (let i = 0; i < 100 && !predicate(); i++)
      await new Promise((r) => setTimeout(r, 10));
    assert.ok(predicate());
  }
  for (const change of [
    { disconnect: false },
    { disconnect: true, enabled: false },
    { disconnect: true, token: "test-kanji" },
  ])
    assert.equal(
      (await request(mf, "/api/wanikani?view=guest", guest, change)).status,
      400,
    );
  assert.equal((await secondDevice("wanikani", {})).learned, "音");
  assert.equal((await second("wanikani", { enabled: false })).connected, true);
  await until(() => c.events.some((event) => event.type === "wanikani"));
  const unlinked = await secondDevice("wanikani", { disconnect: true });
  assert.equal(unlinked.connected, false);
  assert.equal(unlinked.learned, null);
  assert.equal(unlinked.revoked, false);
  await until(
    () => b.events.filter((event) => event.type === "wanikani").length === 2,
  );
  assert.deepEqual(
    b.events.filter((event) => event.type === "wanikani"),
    [{ type: "wanikani" }, { type: "wanikani" }],
  );
  assert.equal(
    a.events.some((event) => event.type === "wanikani"),
    false,
  );
  assert.equal((await second("wanikani", { enabled: true })).connected, false);
  assert.equal((await second("now")).connected, true);
  assert.equal(kanjiReads, 2);
  const relinked = await second("wanikani", {
    enabled: true,
    token: "test-kanji",
  });
  assert.equal(relinked.learned, "音");
  assert.equal(kanjiReads, 4);
  console.log(
    "✓ WaniKani can pause, disconnect and reconnect independently of Spotify",
  );
  const advance = (ms) => clock(mf, "guest", ms);
  const command = async (action, position) => {
    assert.equal(
      (await second("control", { id: recording, action, position })).status,
      204,
    );
  };
  let progress = 12000,
    playing = false;
  guestPlayback = () => ({ progress_ms: progress, is_playing: playing });
  await advance(2500);
  assert.equal((await second("now")).song.position, 12000);
  await command("seek", 13000);
  await advance(460);
  b.socket.send(JSON.stringify({ seq: "101", id: recording }));
  await until(
    () =>
      b.events.some((e) => e.seq === "101") &&
      c.events.some((e) => e.type === "sample"),
  );
  assert.equal(b.events.find((e) => e.seq === "101").data.song.position, 13000);
  assert.equal(
    c.events.findLast((e) => e.type === "sample").data.song.position,
    13000,
  );
  progress = 47000;
  await advance(530);
  assert.equal((await secondDevice("now")).song.position, progress);
  await command("seek", 95000);
  await advance(440);
  const held = Promise.withResolvers();
  let started = false;
  guestPlayback = () => {
    started = true;
    return held.promise;
  };
  const late = secondDevice("now");
  try {
    await until(() => started);
    await advance(2300);
  } finally {
    held.resolve({ progress_ms: progress, is_playing: false });
    guestPlayback = () => ({ progress_ms: progress, is_playing: playing });
  }
  assert.equal((await late).song.position, 95000);
  await advance(950);
  assert.equal((await secondDevice("now")).song.position, progress);
  await command("seek", 31000);
  await command("seek", 95000);
  await command("play");
  playing = true;
  await advance(465);
  assert.equal((await secondDevice("now")).song.position, 95000);
  progress = 31465;
  await advance(530);
  assert.equal((await secondDevice("now")).song.position, 95000);
  progress = 96150;
  await advance(530);
  assert.equal((await secondDevice("now")).song.position, progress);
  guestPlayback = undefined;
  console.log(
    "✓ Short, delayed and queued seek echoes, shared samples and native Spotify seeks",
  );
  const update = await second("lyric-preferences", {
    target: recording,
    edits: { offset: -900 },
  });
  assert.ok(update.version > imported.version);
  assert.equal(update.offset, -900);
  assert.equal(update.choice, 701);
  await until(() => c.events.some((e) => e.type === "lyric-preferences"));
  assert.deepEqual(
    c.events.find((e) => e.type === "lyric-preferences"),
    { type: "lyric-preferences", target: recording, state: update },
  );
  assert.deepEqual((await secondDevice("now")).lyricPreferences, update);
  c.socket.send(JSON.stringify({ seq: "2", id: "" }));
  await until(() => c.events.some((e) => e.seq === "2"));
  const sample = c.events.find((e) => e.seq === "2");
  assert.equal(sample.data.song.id, recording);
  assert.deepEqual(sample.data.lyricPreferences, update);
  assert.deepEqual(sample.state.lyricPreferences, update);
  assert.deepEqual(await preferences(first, recording), ownerPrefs);
  const reset = await secondDevice("lyric-preferences", {
    target: recording,
    edits: { offset: 0, choice: null },
  });
  assert.ok(reset.version > update.version);
  assert.equal(reset.offset, 0);
  assert.equal(reset.choice, null);
  const isReset = (e) =>
    e.type === "lyric-preferences" && e.state.version === reset.version;
  await until(() => b.events.some(isReset));
  assert.deepEqual(b.events.find(isReset).state, reset);
  assert.deepEqual(
    await second("lyric-preferences", {
      target: recording,
      imports: { offset: 30000, choice: 701 },
    }),
    reset,
  );
  const display = { target: "display" };
  const edits = {
    furigana: false,
    katakana: true,
    effects: false,
    mode: "all",
  };
  const settings = await second("lyric-preferences", { ...display, edits });
  assert.deepEqual(settings, { version: 1, ...edits });
  const isDisplay = (e) =>
    e.type === "lyric-preferences" && e.target === "display";
  await until(() => c.events.some(isDisplay));
  assert.deepEqual(c.events.find(isDisplay).state, settings);
  assert.deepEqual(await secondDevice("lyric-preferences", display), settings);
  assert.deepEqual(await first("lyric-preferences", display), { version: 0 });
  assert.deepEqual(await preferences(second, recording), reset);
  console.log(
    "✓ Shared live lyric preferences, matching playback snapshots and durable resets",
  );
  const passports = (as, since = 0, extra = {}) =>
    as("passport", { edition, since, entries: [], ...extra });
  const issued = await passports(second, 0, {
    entries: [entry, { ...entry, look: 2 }],
  });
  assert.deepEqual(issued.unread.sort(), ["chick:0", "chick:2"]);
  await until(() =>
    c.events.some((e) => e.type === "passport" && e.unread?.length === 2),
  );
  const opened = await passports(secondDevice, issued.version, {
    read: ["chick:2"],
  });
  assert.deepEqual(opened.unread, ["chick:0"]);
  await until(() =>
    b.events.some((e) => e.type === "passport" && e.version === opened.version),
  );
  assert.deepEqual(
    b.events.find((e) => e.type === "passport" && e.version === opened.version),
    {
      type: "passport",
      ...(edition ? { edition } : {}),
      version: opened.version,
      entries: [],
      unread: ["chick:0"],
    },
  );
  assert.deepEqual((await passports(second)).unread, ["chick:0"]);
  assert.equal(
    (await passports(second, 0, { read: ["chick:2"] })).version,
    opened.version,
  );
  assert.equal(
    (
      await request(mf, "/api/passport", owner, {
        since: 0,
        edition,
        entries: [],
        read: ["chick:99"],
      })
    ).status,
    400,
  );
  await passports(second, opened.version, { read: ["chick:0"] });
  assert.deepEqual((await passports(secondDevice)).unread, []);
  assert.deepEqual((await passports(first)).unread, ["chick:0"]);
  console.log(
    "✓ Per-design read receipts across two devices, live delivery and profile isolation",
  );
  await second("readings", { target, edits: { [key]: "ふたりで" } });
  await until(() => c.events.some((e) => e.type === "readings"));
  assert.equal(a.events.length, 0);
  assert.equal((await first("readings", { target })).values[key], "ふたり");
  const abandoned = await connect(guest, true);
  assert.equal(
    (await request(mf, "/logout?view=guest", guest, form({}))).status,
    303,
  );
  await secondDevice("readings", { target, edits: { [key]: "ふたつ" } });
  await until(() => c.events.filter((e) => e.type === "readings").length === 2);
  assert.equal(b.events.filter((e) => e.type === "readings").length, 1);
  assert.equal(
    location(await request(mf, abandoned, guest)),
    "/?error=spotify",
  );
  a.socket.send(JSON.stringify({ seq: "1", id: "" }));
  await until(() =>
    a.events.some((e) => e.seq === "1" && e.data.song.id === track.first),
  );
  await request(mf, "/api/disconnect?view=guest", another, form({}));
  assert.equal((await secondDevice("now")).connected, true);
  assert.equal(
    (await request(mf, "/api/disconnect?view=guest", another, {})).status,
    400,
  );
  assert.equal((await secondDevice("library")).length, 1);
  await secondDevice("passport", { since: 0, entries: [entry], edition });
  await secondDevice("season", { target, season: "summer" });
  await secondDevice("lyric-preferences", {
    target: recording,
    edits: { offset: 600, choice: 701 },
  });
  await clock(mf, "guest", 0, false, true);
  const erase = { confirm: "erase-profile" };
  const removed = await secondDevice("disconnect", erase);
  assert.equal(removed.epoch, 1);
  await until(() =>
    c.events.some((e) => e.type === "cleared" && e.epoch === 1),
  );
  assert.equal(
    a.events.some((e) => e.type === "cleared"),
    false,
  );
  const fresh = api(mf, another, true, 1);
  assert.equal((await fresh("now")).connected, false);
  assert.equal((await fresh("wanikani", {})).connected, false);
  assert.equal((await first("now")).song.id, track.first);
  assert.equal((await first("library"))[0].title, "First");
  assert.equal(
    (await first("passport", { since: 0, entries: [], edition })).entries
      .length,
    1,
  );
  assert.deepEqual(await fresh("library"), []);
  assert.deepEqual(
    (await fresh("passport", { since: 0, entries: [], edition })).entries,
    [],
  );
  assert.deepEqual((await passports(fresh)).unread, []);
  const after = await fresh("song", { target, withStatus: true });
  assert.deepEqual(after.readings.values, {});
  assert.equal(after.seasonOverride, null);
  assert.equal(after.instrumental, undefined);
  assert.deepEqual(after.lyricPreferences, { version: 0 });
  assert.deepEqual(await fresh("lyric-preferences", display), { version: 0 });
  assert.deepEqual(await preferences(fresh, recording), { version: 0 });
  assert.deepEqual(await preferences(first, recording), ownerPrefs);
  const internal = await clock(mf, "guest");
  assert.equal(internal.tickets, 0);
  assert.equal(internal.hasToken, false);
  assert.equal(internal.budget.ms, 1100);
  assert.match(
    await (await request(mf, "/", another)).text(),
    /data-epoch="1"/,
  );
  for (const [route, data] of [
    ["readings", { target, edits: { [key]: "ふたり" } }],
    [
      "lyric-preferences",
      { target: recording, edits: { offset: 600, choice: 701 } },
    ],
    ["save", { title: "Stale", plain: "old", target }],
    ["passport", { since: 0, entries: [entry], edition }],
    ["disconnect", erase],
    ["wanikani", { enabled: true, token: "test-kanji" }],
    ["wanikani", { disconnect: true }],
  ]) {
    const r = await request(mf, "/api/" + route + "?view=guest", another, data);
    assert.equal(r.status, 401, route + " should reject a stale copy");
  }
  assert.deepEqual(await preferences(fresh, recording), { version: 0 });
  assert.deepEqual(await fresh("library"), []);
  const deniedReturn = await connect(another, true, 1);
  allowed = false;
  assert.equal(
    location(await request(mf, deniedReturn, another)),
    "/?spotify=ok",
  );
  assert.equal((await fresh("now")).forbidden, true);
  assert.equal((await first("now")).song.id, track.first);
  if (b.socket.readyState === 1) b.socket.close();
  a.socket.close();
  if (c.socket.readyState === 1) c.socket.close();
  console.log(
    "✓ Explicit, isolated erasure including retired passports and rejection of stale devices",
  );

  const hour = 3600000,
    day = 24 * hour,
    grace = 4 * day;
  allowed = true;
  const before = await clock(mf, "guest");
  assert.ok(!before.eraseAfter && before.hasToken);
  assert.ok(before.next > before.now && before.next <= before.now + 12 * hour);
  await fresh("save", { title: "Keep", plain: "lyrics", target });
  const retained = await fresh("lyric-preferences", {
    target: recording,
    edits: { offset: -500, choice: 701 },
  });
  await fresh("passport", { since: 0, entries: [entry], edition });
  tokenStatus = 503;
  const reads = playbackReads;
  const transient = await clock(mf, "guest", 13 * hour, true);
  assert.equal(transient.hasToken, true);
  assert.equal(transient.eraseAfter, undefined);
  assert.ok(
    transient.next > transient.now && transient.next <= transient.now + hour,
  );
  tokenStatus = 400;
  const lost = await clock(mf, "guest", 2 * hour, true);
  assert.equal(lost.hasToken, false);
  assert.equal(lost.next, lost.eraseAfter);
  assert.ok(Math.abs(lost.eraseAfter - lost.now - grace) < 5000);
  assert.equal(
    playbackReads,
    reads,
    "A background check must not sample playback",
  );
  assert.equal((await fresh("now")).eraseAfter, lost.eraseAfter);
  assert.equal((await fresh("library"))[0].title, "Keep");
  const soon = await clock(mf, "guest", grace - 60000, true);
  assert.equal(soon.eraseAfter, lost.eraseAfter);
  const recover = await request(
    mf,
    "/api/authorize?view=guest&epoch=1",
    another,
    form({}),
  );
  const uri = new URL(location(recover));
  assert.equal(uri.searchParams.get("client_id"), client);
  tokenStatus = 200;
  const confirm =
    "/callback?state=" + uri.searchParams.get("state") + "&code=second";
  assert.equal(location(await request(mf, confirm, another)), "/?spotify=ok");
  await clock(mf, "guest", 120000, true);
  assert.equal((await fresh("now")).song.id, track.second);
  assert.equal((await fresh("library"))[0].title, "Keep");
  assert.equal(
    (await fresh("passport", { since: 0, entries: [], edition })).entries
      .length,
    1,
  );
  assert.deepEqual(await preferences(fresh, recording), retained);
  console.log(
    "✓ Permission checks avoid playback, ignore transient errors and preserve data on timely reauthorization",
  );

  const paused = Promise.withResolvers();
  delayedCommand = paused.promise;
  const sent = commands.length;
  const oldControl = fresh("control", { action: "pause", id: track.second });
  try {
    await until(() => commands.length > sent);
    rotateTokens = true;
    assert.equal((await clock(mf, "guest", 13 * hour, true)).rotated, true);
  } finally {
    paused.resolve(new Response(null, { status: 401 }));
    delayedCommand = undefined;
    rotateTokens = false;
  }
  assert.equal((await oldControl).status, 401);
  assert.equal((await clock(mf, "guest")).rotated, true);
  assert.equal((await fresh("now")).song.id, track.second);
  console.log(
    "✓ A late playback error cannot undo a successful token rotation",
  );

  tokenStatus = 400;
  const secondLoss = await clock(mf, "guest", 14 * hour, true);
  assert.equal(secondLoss.next, secondLoss.eraseAfter);
  const abandonedLogin = await connect(another, true, 1);
  assert.equal((await clock(mf, "guest")).hasPendingLogin, true);
  const afterLogin = await clock(mf, "guest", hour, true);
  assert.equal(afterLogin.hasPendingLogin, false);
  assert.equal(afterLogin.next, secondLoss.eraseAfter);
  assert.equal(
    location(await request(mf, abandonedLogin, another)),
    "/?error=spotify",
  );
  const expired = await clock(mf, "guest", grace - hour + 10, true);
  assert.equal(expired.eraseAfter, undefined);
  assert.equal(expired.hasToken, false);
  const blank = api(mf, another, true, 2);
  assert.deepEqual(await preferences(blank, recording), { version: 0 });
  assert.deepEqual(await blank("library"), []);
  assert.equal(
    (await blank("passport", { since: 0, entries: [], edition })).entries
      .length,
    0,
  );
  assert.equal((await first("library"))[0].title, "First");
  console.log(
    "✓ A full four days without reconnection clears only the affected profile",
  );
  return ownerPrefs;
}

async function afterRestart(mf, expected) {
  const owner = cookie(await login(mf, ownerKey));
  const device = api(mf, owner);
  const saved = await preferences(device, track.second);
  assert.deepEqual(saved, expected);
  assert.deepEqual(
    await device("lyric-preferences", { target: track.second }),
    saved,
  );
  const search = await device("lyrics", {
    title: preferred.trackName,
    artist: preferred.artistName,
  });
  assert.deepEqual(
    search.map((item) => item.id),
    [701],
  );
  const result = await device("lyrics", { id: saved.choice });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, preferred.id);
  assert.equal(result[0].synced, preferred.syncedLyrics);
  assert.equal(result[0].duration, 150000);
  assert.deepEqual(await device("lyrics", { id: 703 }), []);
  assert.deepEqual(await device("lyrics", { id: 704 }), []);
  assert.equal(
    (await request(mf, "/api/lyrics", owner, { id: "702" })).status,
    400,
  );
  console.log(
    "✓ A new device can recover a persisted LRCLIB choice outside current search results",
  );
}

try {
  const build = spawnSync(
    "bun",
    ["x", "--no-install", "wrangler", "deploy", "--dry-run", "--outdir", temp],
    { stdio: "inherit" },
  );
  if (build.status !== 0) throw build.error ?? new Error("Worker build failed");
  const storage = join(temp, "profiles");
  const mf = runtime(guestKey, storage);
  let saved;
  try {
    saved = await test(mf);
  } finally {
    await mf.dispose();
  }
  const restarted = runtime(guestKey, storage);
  try {
    await afterRestart(restarted, saved);
  } finally {
    await restarted.dispose();
  }
  for (const secret of [undefined, "short", "x".repeat(201), ownerKey]) {
    const solo = runtime(secret);
    try {
      assert.equal(
        location(
          await login(solo, secret && secret !== ownerKey ? secret : guestKey),
        ),
        "/#clave",
      );
      assert.match(cookie(await login(solo, ownerKey)), /^__Host-yomi=o\./);
    } finally {
      await solo.dispose();
    }
  }
  console.log(
    "✓ One listener by default, including missing, invalid or duplicate guest passwords",
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
