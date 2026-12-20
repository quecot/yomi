// Exercise the bundled Worker and SQLite Durable Objects locally. All Spotify
// responses, accounts, sessions and track data below are disposable fixtures.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { origin, passportEdition as edition } from "../generated/site.ts";

const require = createRequire(import.meta.url);
const { Miniflare, Response, convertV4MiniflareOptions } = createRequire(require.resolve("wrangler"))("miniflare");
const temp = mkdtempSync(join(tmpdir(), "yomi-profiles-"));
const ownerKey = randomBytes(24).toString("base64url");
const guestKey = randomBytes(24).toString("base64url");
const client = "f".repeat(32);
const track = { first: "a".repeat(22), second: "b".repeat(22) };
const commands = [], exchanges = [];
let allowed = true;
let tokenStatus = 200, playbackReads = 0;
let delayedCommand, rotateTokens = false;
const json = value => new Response(JSON.stringify(value), {
  headers: { "Content-Type": "application/json" },
});

async function spotify(req) {
  const url = new URL(req.url);
  if (url.href === "https://accounts.spotify.com/api/token") {
    const data = new URLSearchParams(await req.text());
    assert.equal(data.get("client_id"), client);
    if (data.get("grant_type") === "refresh_token") {
      const who = data.get("refresh_token").replace(/^new-/, "");
      assert.ok(Object.hasOwn(track, who));
      if (tokenStatus === 200 && rotateTokens)
        return json({ access_token: "new-" + who, refresh_token: "new-" + who, expires_in: 3600 });
      if (tokenStatus === 200) return json({ access_token: who, expires_in: 3600 });
      return new Response(JSON.stringify({
        error: tokenStatus === 400 ? "invalid_grant" : "temporarily_unavailable",
      }), { status: tokenStatus });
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
      currently_playing_type: "track", progress_ms: 12000, is_playing: true,
      item: { id: track[who], name: who, artists: [{ name: "Test" }], duration_ms: 150000 },
    });
  commands.push([who, url.pathname]);
  if (delayedCommand) return delayedCommand;
  return new Response(null, { status: 204 });
}
// The clock and the ability to trigger an alarm exist only in this in-memory
// Miniflare module. The Worker uploaded by Wrangler has no testing endpoints.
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
    method: "POST", body: JSON.stringify({ advance, fire, legacy }),
  });
  return res.json();
}
function runtime(secret) {
  return new Miniflare(convertV4MiniflareOptions({
    modules: true,
    script: clockedWorker(),
    compatibilityDate: "2026-10-19",
    bindings: { PASSWORD: ownerKey, ...(secret && { GUEST_PASSWORD: secret }) },
    durableObjects: { PLAYER: { className: "FixturePlayer", useSQLite: true } },
    serviceBindings: {
      ASSETS(req) {
        const path = new URL(req.url).pathname;
        assert.ok(["/login.html", "/index.html", "/privacy.html"].includes(path));
        return new Response(readFileSync("dist" + path), {
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      },
    },
    outboundService: spotify,
    cf: false,
  }));
}
const form = data => new URLSearchParams(data);
function request(mf, path, cookie = "", data, headers = {}) {
  const post = data !== undefined;
  const body = !post ? undefined : data instanceof URLSearchParams ? data : JSON.stringify(data);
  return mf.dispatchFetch(origin + path, {
    method: post ? "POST" : "GET",
    redirect: "manual",
    headers: {
      Cookie: cookie, Origin: origin,
      ...(post && { "Content-Length": String(Buffer.byteLength(body.toString())) }),
      ...(post && !(body instanceof URLSearchParams) && { "Content-Type": "application/json" }),
      ...headers,
    },
    body,
  });
}
function cookie(r, name = "__Host-yomi") {
  const value = r.headers.getSetCookie().find(s => s.startsWith(name + "="));
  assert.match(value, /Secure; HttpOnly; SameSite=Lax; Path=\//);
  return value.split(";")[0];
}
const location = r => r.headers.get("location");
const login = (mf, password, jar) => request(mf, "/login", jar, form({ password }));
function api(mf, jar, guest = false, epoch = 0) {
  return async (path, data) => {
    const params = [guest && "view=guest", epoch && "epoch=" + epoch].filter(Boolean);
    const url = "/api/" + path + (params.length ? (path.includes("?") ? "&" : "?") + params.join("&") : "");
    const r = await request(mf, url, jar, data);
    assert.equal(r.status, 200, path + " failed with " + r.status);
    return r.json();
  };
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
  assert.doesNotMatch(await (await request(mf, "/", owner)).text(), /data-profile/);
  assert.match(await (await request(mf, "/", guest)).text(), /<html[^>]*data-profile="guest"/);
  assert.equal((await request(mf, "/api/library", guest)).status, 401);
  assert.equal((await request(mf, "/api/library?view=guest", owner)).status, 401);
  assert.equal((await request(mf, "/api/library", guest.replace("=g.", "=o."))).status, 401);
  assert.equal((await request(mf, "/api/save", guest, { title: "stale", plain: "old" })).status, 401);
  assert.equal((await request(mf, "/api/connect", owner, form({ client }), { Origin: "https://wrong.invalid" })).status, 403);

  const exp = String(Date.now() + 600000);
  const legacy = "__Host-yomi=" + exp + "." +
    createHmac("sha256", ownerKey).update("yomi-session:" + exp).digest("base64url");
  const first = api(mf, owner);
  const second = api(mf, guest, true);
  const target = track.first;
  const key = JSON.stringify(["二人", 0, "二人"]);
  const entry = { id: "chick", look: 0, at: Date.now(), zone: 0, side: "left",
    season: "winter", track: target, title: "First", artist: "Test" };
  const manual = await first("save", { title: "First", plain: "二人", target });
  await first("readings", { target, edits: { [key]: "ふたり" } });
  await first("season", { target, season: "winter" });
  await first("passport", { since: 0, entries: [entry], edition });
  assert.equal((await api(mf, legacy)("library"))[0].id, manual.id);
  assert.deepEqual(await second("library"), []);
  assert.equal(await second("song", { id: manual.id }), null);
  assert.deepEqual((await second("readings", { target })).values, {});
  assert.deepEqual((await second("passport", { since: 0, entries: [], edition })).entries, []);
  assert.equal((await second("song", { target, withStatus: true })).seasonOverride, null);
  await second("save", { title: "Second", plain: "guest", target });
  await second("instrumental", { target, instrumental: true });
  assert.equal((await first("song", { target, withStatus: true })).saved.plain, "二人");
  assert.equal((await first("library"))[0].title, "First");
  assert.equal((await api(mf, another, true)("library?since=0")).entries[0].title, "Second");
  console.log("✓ Existing session, separate libraries, passports, preferences and corrections");

  async function connect(jar, isGuest, epoch = 0) {
    const endpoint = new URL("/api/connect", origin);
    if (isGuest) endpoint.searchParams.set("view", "guest");
    if (epoch) endpoint.searchParams.set("epoch", String(epoch));
    const r = await request(mf, endpoint.pathname + endpoint.search, jar,
      form({ client: isGuest ? "d".repeat(32) : client }));
    assert.equal(r.status, 303);
    const url = new URL(location(r));
    assert.equal(url.origin, "https://accounts.spotify.com");
    assert.equal(url.searchParams.get("client_id"), client);
    assert.equal(url.searchParams.get("redirect_uri"), origin + "/callback");
    assert.equal(url.searchParams.get("code_challenge_method"), "S256");
    return "/callback?state=" + url.searchParams.get("state") + "&code=" + (isGuest ? "second" : "first");
  }
  const wrongClient = await request(mf, "/api/connect?view=guest", guest, form({ client }));
  assert.equal(location(wrongClient), "/?error=client");
  const ownerReturn = await connect(owner, false);
  assert.equal(location(await request(mf, ownerReturn, guest)), "/?error=spotify");
  assert.equal(location(await request(mf, ownerReturn, owner)), "/?spotify=ok");
  assert.equal(location(await request(mf, ownerReturn, owner)), "/?error=spotify");
  const guestReturn = await connect(guest, true);
  assert.equal(location(await request(mf, guestReturn, owner)), "/?error=spotify");
  assert.equal(location(await request(mf, guestReturn, another)), "/?error=spotify");
  const handoff = cookie(await request(mf, guestReturn), "__Host-yomi-return");
  assert.deepEqual(exchanges, ["first"]);
  assert.equal(location(await login(mf, ownerKey, handoff)), "/?error=spotify");
  assert.equal(location(await login(mf, guestKey, handoff)), "/?spotify=ok");
  assert.equal(location(await login(mf, guestKey, handoff)), "/?error=spotify");
  assert.deepEqual(exchanges, ["first", "second"]);
  assert.equal((await first("now")).song.id, track.first);
  assert.equal((await second("now")).song.id, track.second);
  assert.equal((await second("control", { action: "pause", id: track.first })).status, 409);
  assert.equal((await second("control", { action: "pause", id: track.second })).status, 204);
  assert.deepEqual(commands, [["second", "/v1/me/player/pause"]]);
  console.log("✓ Account-bound Spotify consent, Safari handoff, replay protection and playback");

  async function open(jar, guest) {
    const r = await request(mf, "/api/live" + (guest ? "?view=guest" : ""), jar, undefined,
      { Upgrade: "websocket" });
    assert.equal(r.status, 101);
    const socket = r.webSocket;
    socket.accept();
    const events = [];
    socket.addEventListener("message", e => events.push(JSON.parse(e.data)));
    return { socket, events };
  }
  const a = await open(owner, false);
  const b = await open(guest, true);
  const c = await open(another, true);
  async function until(predicate) {
    for (let i = 0; i < 100 && !predicate(); i++)
      await new Promise(r => setTimeout(r, 10));
    assert.ok(predicate());
  }
  await second("readings", { target, edits: { [key]: "ふたりで" } });
  await until(() => c.events.some(e => e.type === "readings"));
  assert.equal(a.events.length, 0);
  assert.equal((await first("readings", { target })).values[key], "ふたり");
  const abandoned = await connect(guest, true);
  assert.equal((await request(mf, "/logout?view=guest", guest, form({}))).status, 303);
  // Assert actual delivery. A WebSocket close handshake can still be in flight.
  await api(mf, another, true)("readings", { target, edits: { [key]: "ふたつ" } });
  await until(() => c.events.filter(e => e.type === "readings").length === 2);
  assert.equal(b.events.filter(e => e.type === "readings").length, 1);
  assert.equal(location(await request(mf, abandoned, guest)), "/?error=spotify");
  a.socket.send(JSON.stringify({ seq: "1", id: "" }));
  await until(() => a.events.some(e => e.seq === "1" && e.data.song.id === track.first));
  const secondDevice = api(mf, another, true);
  // Previous releases posted a blank form. They cannot consent to deletion.
  await request(mf, "/api/disconnect?view=guest", another, form({}));
  assert.equal((await secondDevice("now")).connected, true);
  assert.equal((await request(mf, "/api/disconnect?view=guest", another, {})).status, 400);
  assert.equal((await secondDevice("library")).length, 1);
  await secondDevice("passport", { since: 0, entries: [entry], edition });
  await secondDevice("season", { target, season: "summer" });
  await clock(mf, "guest", 0, false, true);
  const erase = { confirm: "erase-profile" };
  const removed = await secondDevice("disconnect", erase);
  assert.equal(removed.epoch, 1);
  await until(() => c.events.some(e => e.type === "cleared" && e.epoch === 1));
  assert.equal(a.events.some(e => e.type === "cleared"), false);
  const fresh = api(mf, another, true, 1);
  assert.equal((await fresh("now")).connected, false);
  assert.equal((await first("now")).song.id, track.first);
  assert.equal((await first("library"))[0].title, "First");
  assert.equal((await first("passport", { since: 0, entries: [], edition })).entries.length, 1);
  assert.deepEqual(await fresh("library"), []);
  assert.deepEqual((await fresh("passport", { since: 0, entries: [], edition })).entries, []);
  const after = await fresh("song", { target, withStatus: true });
  assert.deepEqual(after.readings.values, {});
  assert.equal(after.seasonOverride, null);
  assert.equal(after.instrumental, undefined);
  const internal = await clock(mf, "guest");
  assert.equal(internal.tickets, 0);
  assert.equal(internal.hasToken, false);
  assert.equal(internal.budget.ms, 1100);
  assert.match(await (await request(mf, "/", another)).text(), /data-epoch="1"/);
  for (const [route, data] of [
    ["readings", { target, edits: { [key]: "ふたり" } }],
    ["save", { title: "Stale", plain: "old", target }],
    ["passport", { since: 0, entries: [entry], edition }],
    ["disconnect", erase],
  ]) {
    const r = await request(mf, "/api/" + route + "?view=guest", another, data);
    assert.equal(r.status, 401, route + " should reject a stale copy");
  }
  assert.deepEqual(await fresh("library"), []);
  const deniedReturn = await connect(another, true, 1);
  allowed = false;
  assert.equal(location(await request(mf, deniedReturn, another)), "/?spotify=ok");
  assert.equal((await fresh("now")).forbidden, true);
  assert.equal((await first("now")).song.id, track.first);
  if (b.socket.readyState === 1) b.socket.close();
  a.socket.close();
  if (c.socket.readyState === 1) c.socket.close();
  console.log("✓ Explicit, isolated erasure including retired passports and rejection of stale devices");

  const hour = 3600000, day = 24 * hour, grace = 4 * day;
  allowed = true;
  const before = await clock(mf, "guest");
  assert.ok(!before.eraseAfter && before.hasToken);
  assert.ok(before.next > before.now && before.next <= before.now + 12 * hour);
  await fresh("save", { title: "Keep", plain: "lyrics", target });
  await fresh("passport", { since: 0, entries: [entry], edition });
  tokenStatus = 503;
  const reads = playbackReads;
  const transient = await clock(mf, "guest", 13 * hour, true);
  assert.equal(transient.hasToken, true);
  assert.equal(transient.eraseAfter, undefined);
  assert.ok(transient.next > transient.now && transient.next <= transient.now + hour);
  tokenStatus = 400;
  const lost = await clock(mf, "guest", 2 * hour, true);
  assert.equal(lost.hasToken, false);
  assert.equal(lost.next, lost.eraseAfter);
  assert.ok(Math.abs(lost.eraseAfter - lost.now - grace) < 5000);
  assert.equal(playbackReads, reads, "A background check must not sample playback");
  assert.equal((await fresh("now")).eraseAfter, lost.eraseAfter);
  assert.equal((await fresh("library"))[0].title, "Keep");
  const soon = await clock(mf, "guest", grace - 60000, true);
  assert.equal(soon.eraseAfter, lost.eraseAfter);
  const recover = await request(mf, "/api/authorize?view=guest&epoch=1", another, form({}));
  const uri = new URL(location(recover));
  assert.equal(uri.searchParams.get("client_id"), client);
  tokenStatus = 200;
  const confirm = "/callback?state=" + uri.searchParams.get("state") + "&code=second";
  assert.equal(location(await request(mf, confirm, another)), "/?spotify=ok");
  await clock(mf, "guest", 120000, true);
  assert.equal((await fresh("now")).song.id, track.second);
  assert.equal((await fresh("library"))[0].title, "Keep");
  assert.equal((await fresh("passport", { since: 0, entries: [], edition })).entries.length, 1);
  console.log("✓ Permission checks avoid playback, ignore transient errors and preserve data on timely reauthorization");

  // Hold a 401 for an old token until a scheduled check has rotated both
  // credentials. That late 401 must not revert the new connection.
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
  console.log("✓ A late playback error cannot undo a successful token rotation");

  tokenStatus = 400;
  const secondLoss = await clock(mf, "guest", 14 * hour, true);
  assert.equal(secondLoss.next, secondLoss.eraseAfter);
  const abandonedLogin = await connect(another, true, 1);
  assert.equal((await clock(mf, "guest")).hasPendingLogin, true);
  const afterLogin = await clock(mf, "guest", hour, true);
  assert.equal(afterLogin.hasPendingLogin, false);
  assert.equal(afterLogin.next, secondLoss.eraseAfter);
  assert.equal(location(await request(mf, abandonedLogin, another)), "/?error=spotify");
  const expired = await clock(mf, "guest", grace - hour + 10, true);
  assert.equal(expired.eraseAfter, undefined);
  assert.equal(expired.hasToken, false);
  const blank = api(mf, another, true, 2);
  assert.deepEqual(await blank("library"), []);
  assert.equal((await blank("passport", { since: 0, entries: [], edition })).entries.length, 0);
  assert.equal((await first("library"))[0].title, "First");
  console.log("✓ A full four days without reconnection clears only the affected profile");
}

try {
  const build = spawnSync("bunx", ["--no-install", "wrangler", "deploy", "--dry-run", "--outdir", temp],
    { stdio: "inherit" });
  if (build.status !== 0) throw build.error ?? new Error("Worker build failed");
  const mf = runtime(guestKey);
  try { await test(mf); } finally { await mf.dispose(); }
  for (const secret of [undefined, "short", "x".repeat(201), ownerKey]) {
    const solo = runtime(secret);
    try {
      assert.equal(location(await login(solo, secret && secret !== ownerKey ? secret : guestKey)), "/#clave");
      assert.match(cookie(await login(solo, ownerKey)), /^__Host-yomi=o\./);
    } finally { await solo.dispose(); }
  }
  console.log("✓ One listener by default, including missing, invalid or duplicate guest passwords");
} finally {
  rmSync(temp, { recursive: true, force: true });
}
