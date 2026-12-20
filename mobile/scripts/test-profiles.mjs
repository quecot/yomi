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
const json = value => new Response(JSON.stringify(value), {
  headers: { "Content-Type": "application/json" },
});

async function spotify(req) {
  const url = new URL(req.url);
  if (url.href === "https://accounts.spotify.com/api/token") {
    const data = new URLSearchParams(await req.text());
    assert.equal(data.get("client_id"), client);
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
  const who = req.headers.get("authorization").replace("Bearer ", "");
  assert.ok(Object.hasOwn(track, who));
  if (!allowed && who === "second") return new Response(null, { status: 403 });
  if (url.pathname === "/v1/me/player/currently-playing")
    return json({
      currently_playing_type: "track", progress_ms: 12000, is_playing: true,
      item: { id: track[who], name: who, artists: [{ name: "Test" }], duration_ms: 150000 },
    });
  commands.push([who, url.pathname]);
  return new Response(null, { status: 204 });
}
function runtime(secret) {
  return new Miniflare(convertV4MiniflareOptions({
    modules: true,
    script: readFileSync(join(temp, "worker.js"), "utf8"),
    compatibilityDate: "2026-10-19",
    bindings: { PASSWORD: ownerKey, ...(secret && { GUEST_PASSWORD: secret }) },
    durableObjects: { PLAYER: { className: "Player", useSQLite: true } },
    serviceBindings: {
      ASSETS(req) {
        const path = new URL(req.url).pathname;
        assert.ok(["/login.html", "/index.html"].includes(path));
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
function api(mf, jar, guest = false) {
  return async (path, data) => {
    const url = "/api/" + path + (guest ? (path.includes("?") ? "&" : "?") + "view=guest" : "");
    const r = await request(mf, url, jar, data);
    assert.equal(r.status, 200, path + " failed with " + r.status);
    return r.json();
  };
}

async function test(mf) {
  assert.match(await (await request(mf, "/")).text(), /id="pass"/);
  assert.equal((await request(mf, "/api/library?view=guest")).status, 401);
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

  async function connect(jar, isGuest) {
    const r = await request(mf, "/api/connect" + (isGuest ? "?view=guest" : ""), jar,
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
  await request(mf, "/api/disconnect?view=guest", another, form({}));
  assert.equal((await api(mf, another, true)("now")).connected, false);
  assert.equal((await first("now")).song.id, track.first);
  assert.equal((await api(mf, another, true)("library")).length, 1);
  allowed = false;
  const deniedReturn = await connect(another, true);
  assert.equal(location(await request(mf, deniedReturn, another)), "/?spotify=ok");
  assert.equal((await api(mf, another, true)("now")).forbidden, true);
  assert.equal((await first("now")).song.id, track.first);
  if (b.socket.readyState === 1) b.socket.close();
  a.socket.close();
  c.socket.close();
  console.log("✓ Live sync, sign-out on one device and independent disconnect");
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
