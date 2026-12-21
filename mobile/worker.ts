import { analyze } from "./references";
import { clearProfile, permissionCheck, permissionRetry, reconnectWindow } from "./profile-lifetime";
import { validTrack, type RequestTrack } from "./alignment";
import { originalText, plan, validTiming } from "./src/sync";
import { parseLrc, type Timing } from "./src/timing";
import { alternatives, lrclibLrc } from "./sources";
import { playbackCommand } from "./commands";
import { boardingHistory, createPassport, stampPassport } from "./passport-ledger";
import { passportRequest, passportWire, type PassportRequest } from "./src/passport-state";
import {
  mergeReadings, readingRequest, type ReadingRequest, type ReadingState,
} from "./src/reading-state";
import {
  lyricPreferenceRequest, mergeLyricPreferences, validLyricChoice,
  type LyricPreferenceRequest, type LyricPreferences,
} from "./src/lyric-preferences";
import { recordingTempo } from "./tempo";
import { isSeason, songSeason } from "./src/song-season";
import type { Season } from "./src/daylight";
import { DurableObject } from "cloudflare:workers";
import { origin, passportEdition, providerHeaders } from "./generated/site";
import { trainSession } from "./train-session";
import type { Carriage } from "./src/boarding";
const callback = origin + "/callback";
type Secrets = Env & { PASSWORD: string; GUEST_PASSWORD?: string };
const bytes = (text: string) => new TextEncoder().encode(text);
const base64 = (data: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(data)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
const random = () => base64(crypto.getRandomValues(new Uint8Array(32)).buffer);
async function equal(a: string, b: string) {
  const hash = (s: string) => crypto.subtle.digest("SHA-256", bytes(s));
  return crypto.subtle.timingSafeEqual(await hash(a), await hash(b));
}
async function sign(secret: string, payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    bytes(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return base64(
    await crypto.subtle.sign("HMAC", key, bytes("yomi-session:" + payload)),
  );
}
// The original password, cookie format and Durable Object name remain valid.
// Only a verified session selects a player. A URL or request body never can.
type Profile = "owner" | "guest";
function guestSecret(env: Secrets) {
  const value = env.GUEST_PASSWORD;
  return value && value.length >= 16 && value.length <= 200 && value !== env.PASSWORD ? value : undefined;
}
async function login(pass: string, env: Secrets) {
  const guest = guestSecret(env);
  const [isOwner, isGuest] = await Promise.all([
    equal(pass, env.PASSWORD),
    equal(pass, guest ?? env.PASSWORD),
  ]);
  if (!isOwner && !(guest && isGuest)) return;
  const profile: Profile = isOwner ? "owner" : "guest";
  const payload = [isOwner ? "o" : "g", Date.now() + 15552000000, random()].join(".");
  const signature = await sign(isOwner ? env.PASSWORD : guest!, payload);
  return { profile, cookie: payload + "." + signature };
}
async function session(req: Request, env: Secrets) {
  const match = req.headers.get("Cookie")?.match(
    /(?:^|; *)__Host-yomi=((?:([og])\.)?(\d{13})(?:\.([\w-]{43}))?)\.([\w-]{43})(?:;|$)/,
  );
  if (!match || !!match[2] !== !!match[4] || +match[3] <= Date.now()) return;
  const profile: Profile = match[2] === "g" ? "guest" : "owner";
  const key = profile === "guest" ? guestSecret(env) : env.PASSWORD;
  if (key && await equal(match[5], await sign(key, match[1])))
    return { profile, expires: +match[3], tag: match[4] ?? match[5] };
}
function redirect(location: string, cookie?: string, handoff?: string) {
  const headers = new Headers({ location });
  if (cookie !== undefined)
    headers.set(
      "Set-Cookie",
      "__Host-yomi=" +
        cookie +
        "; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=" +
        (cookie ? 15552000 : 0),
    );
  if (handoff !== undefined)
    headers.append(
      "Set-Cookie",
      "__Host-yomi-return=" + handoff +
        "; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=" + (handoff ? 600 : 0),
    );
  return new Response(null, { status: 303, headers });
}
type Connection = {
  checkAt?: number;
  controls?: boolean;
  client: string;
  access: string;
  refresh: string;
  expires: number;
};
type Pending = {
  client: string;
  verifier: string;
  tag: string;
  state: string;
  handoff?: { ticket: string; code: string };
  expires: number;
};
type Playback = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  position: number;
  playing: boolean;
  image: string;
  imageLarge?: string;
  at: number;
};
// A player can repeat its last snapshot or advance along the old timeline
// while Spotify applies a seek. An unrelated position is a native seek.
function seekEcho(next: Playback, target: Playback, before: Playback[]) {
  const elapsed = (song: Playback) => Math.max(0, next.at - song.at);
  const advance = target.playing ? elapsed(target) : 0;
  const error = Math.abs(next.position - Math.min(target.duration, target.position + advance));
  if (error <= (target.playing ? 320 : 0)) return false;
  const margin = Math.min(450, error / 2);
  return before.some(song =>
    next.position >= song.position - margin &&
    next.position <= song.position + (song.playing ? elapsed(song) : advance) + margin,
  );
}
type Result = {
  eraseAfter?: number;
  carriage?: Carriage;
  controls?: boolean;
  trackRevision?: number;
  readingVersion?: number;
  lyricPreferences?: LyricPreferences;
  displayPreferences?: LyricPreferences;
  seasonOverride?: Season | null;
  song?: Playback | null;
  connected: boolean;
  retry?: number;
  error?: boolean;
  forbidden?: boolean;
  serverTime?: number;
  processing?: number;
};
type TimingUpdate = {
  id: string;
  target: string;
  updated: number;
  timing: Timing;
};
type Saved = {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  synced?: string;
  plain?: string;
  source: string;
  target?: string;
};
export class Player extends DurableObject<Secrets> {
  private readonly trains: ReturnType<typeof trainSession>;
  constructor(ctx: DurableObjectState, env: Secrets) {
    super(ctx, env);
    this.trains = trainSession(ctx.storage.kv, Math.random, () =>
      boardingHistory(ctx.storage.sql, passportEdition));
    this.epoch = this.kv.get<number>("profile-epoch") ?? 0;
    this.eraseAfter = this.kv.get<number>("erase-after") ?? 0;
    createPassport(ctx.storage.sql, passportEdition);
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS library(id TEXT PRIMARY KEY, title TEXT, artist TEXT, source TEXT, target TEXT UNIQUE, body TEXT, updated INTEGER)",
    );
    ctx.storage.sql.exec(
      "CREATE TABLE IF NOT EXISTS alignment(key TEXT PRIMARY KEY, job TEXT, result TEXT, expires INTEGER)",
    );
    // Existing installations have no permission-check alarm yet. Do not
    // touch a newer OAuth token or extend an existing deletion deadline.
    const current = this.kv.get<Connection>("connection");
    if (this.eraseAfter) ctx.waitUntil(this.wake(this.eraseAfter));
    else if (current) ctx.waitUntil(this.wake(current.checkAt ?? Date.now() + 60000));
  }
  // Keep the backlog on Cloudflare so closing the PWA does not cancel a job.
  async alignment(epoch: number, key: string, track?: RequestTrack, measured?: Timing) {
    this.current(epoch);
    const sql = this.ctx.storage.sql;
    const now = Date.now();
    sql.exec("DELETE FROM alignment WHERE expires<=?", now);
    const [existing] = sql
      .exec(
        "SELECT result,job IS NOT NULL AS pending FROM alignment WHERE key=?",
        key,
      )
      .toArray();
    if (existing?.result)
      return { timing: JSON.parse(String(existing.result)) };
    if (measured && track) {
      // A private, verified measurement can fill an empty or unavailable slot.
      sql.exec(
        "INSERT OR REPLACE INTO alignment VALUES (?,NULL,?,?)",
        key,
        JSON.stringify(measured),
        now + 365 * 86400000,
      );
      return { timing: measured };
    }
    if (existing) return existing.pending ? { pending: key } : {};
    if (
      !track ||
      Number(
        sql
          .exec("SELECT count(*) AS n FROM alignment WHERE job IS NOT NULL")
          .one().n,
      ) >= 16
    )
      return {};
    sql.exec(
      "INSERT INTO alignment VALUES (?,?,NULL,?)",
      key,
      JSON.stringify(track),
      now + 3600000,
    );
    await this.wake(Date.now() + 250);
    return { pending: key };
  }
  // Keep the pre-existing deployment-wide allowance. Only the duration
  // crosses the boundary, never the track, recording or transcript.
  reserve(ms: number) {
    const day = Math.floor(Date.now() / 86400000);
    const usage = this.kv.get<{ day: number; ms: number }>("ai-budget");
    const total = (usage?.day === day ? usage.ms : 0) + ms + 2000;
    if (total > 60 * 60000) return false;
    this.kv.put("ai-budget", { day, ms: total });
    return true;
  }
  async alarm() {
    const pending = this.kv.get<Pending>("oauth");
    if (pending) {
      if (pending.expires <= Date.now()) this.kv.delete("oauth");
      else await this.wake(pending.expires);
    }
    await this.checkPermission();
    const epoch = this.epoch;
    const storage = this.ctx.storage,
      sql = storage.sql;
    sql.exec("DELETE FROM alignment WHERE expires<=?", Date.now());
    const [job] = sql
      .exec(
        "SELECT key,job FROM alignment WHERE job IS NOT NULL ORDER BY rowid LIMIT 1",
      )
      .toArray();
    if (!job) return;
    const t: RequestTrack = JSON.parse(String(job.job));
    let result: Timing | null = null;
    try {
      const players = this.env.PLAYER;
      result = await analyze(t, this.env.AI, () =>
        epoch !== this.epoch ? false : this.ctx.id.equals(players.idFromName("owner"))
          ? this.reserve(t.duration)
          : players.getByName("owner").reserve(t.duration),
      );
    } catch {
      // Failed analysis must never take down the library or player.
    }
    if (epoch !== this.epoch) return;
    // Remove the temporary lyrics immediately, including on a failed match.
    sql.exec(
      "UPDATE alignment SET job=NULL,result=?,expires=? WHERE key=? AND job IS NOT NULL",
      result ? JSON.stringify(result) : null,
      Date.now() + (result ? 180 * 86400000 : 6 * 3600000),
      job.key,
    );
    if (
      sql
        .exec("SELECT 1 FROM alignment WHERE job IS NOT NULL LIMIT 1")
        .toArray().length
    )
      await this.wake(Date.now() + 250);
  }
  // A blank target is the library index. Other counters belong to Spotify IDs.
  private revision(target = "") {
    return this.kv.get<number>("revision:" + target) ?? 0;
  }
  private bump(target = "") {
    const next = this.revision(target) + 1;
    this.kv.put("revision:" + target, next);
    return next;
  }
  library(since?: number, epoch = this.epoch) {
    this.current(epoch);
    const version = this.revision();
    if (since === version) return { version, entries: null };
    const entries = this.ctx.storage.sql
      .exec(
        "SELECT id,title,artist,source,target FROM library ORDER BY updated DESC",
      )
      .toArray();
    return since === undefined ? entries : { version, entries };
  }
  passport(request: PassportRequest, epoch = this.epoch) {
    this.current(epoch);
    const { delta, changed, readChanged } = stampPassport(this.ctx.storage.sql, request, passportEdition);
    if (changed.length) this.trains.stamped(changed);
    if (changed.length || readChanged) {
      this.notify({ type: "passport", ...passportWire({ ...delta, entries: changed }) });
    }
    return passportWire(delta);
  }
  // The preference belongs to the recording, independently of lyric edits.
  // Cache the current track so playback samples don't add a storage read.
  private preference?: { target: string; season: Season | null };
  private seasonFor(target: string) {
    if (this.preference?.target !== target)
      this.preference = {
        target,
        season: this.kv.get<Season>("season:" + target) ?? null,
      };
    return this.preference.season;
  }
  setSeason(target: string, season: Season | null, epoch = this.epoch) {
    this.current(epoch);
    if (this.seasonFor(target) !== season) {
      if (season === null) this.kv.delete("season:" + target);
      else this.kv.put("season:" + target, season);
      this.preference = { target, season };
    }
    return { season };
  }
  private pronunciation?: { target: string; state: ReadingState };
  private readingsFor(target: string) {
    if (this.pronunciation?.target !== target) {
      this.pronunciation = {
        target,
        state: this.kv.get<ReadingState>("readings:" + target) ??
          { version: 0, values: {} },
      };
    }
    return this.pronunciation.state;
  }
  readings(request: ReadingRequest, epoch = this.epoch) {
    this.current(epoch);
    // A previously unlinked text might have been bound while this device
    // was offline. Resolve its current recording before importing old edits.
    const { target: id } = request;
    const target = id.length === 36 ? this.song(id, "")?.target || id : id;
    const previous = this.readingsFor(target);
    if (!request.edits && !request.imports) return previous;
    const state = mergeReadings(previous, request);
    if (state !== previous) {
      if (bytes(JSON.stringify(state)).length > 256000) return null;
      this.kv.put("readings:" + target, state);
      this.pronunciation = { target, state };
      this.notify({ type: "readings", target, state });
    }
    return state;
  }
  private lyricCache?: { target: string; state: LyricPreferences };
  private displayCache?: LyricPreferences;
  private preferencesFor(target: string) {
    if (target === "display")
      return this.displayCache ??= this.kv.get<LyricPreferences>("lyric-preferences:display") ??
        { version: 0 };
    if (this.lyricCache?.target !== target) {
      this.lyricCache = {
        target,
        state: this.kv.get<LyricPreferences>("lyric-preferences:" + target) ?? { version: 0 },
      };
    }
    return this.lyricCache.state;
  }
  // A save includes the choice reset in its transaction. Publish only
  // after it commits so the cache and other devices see the same revision.
  private writePreferences(request: LyricPreferenceRequest) {
    const previous = this.preferencesFor(request.target);
    const state = mergeLyricPreferences(previous, request);
    if (state !== previous) this.kv.put("lyric-preferences:" + request.target, state);
    return state;
  }
  private publishPreferences(target: string, state: LyricPreferences) {
    if (target === "display") this.displayCache = state;
    else this.lyricCache = { target, state };
    this.notify({ type: "lyric-preferences", target, state });
  }
  lyricPreferences(request: LyricPreferenceRequest, epoch = this.epoch) {
    this.current(epoch);
    const { target, edits, imports } = request;
    const previous = this.preferencesFor(target);
    // An existing library link predates sync. Preserve it against stale
    // imports, while allowing a deliberate LRCLIB selection at any time.
    if (
      imports?.choice !== undefined && edits?.choice === undefined &&
      previous.choice === undefined &&
      this.ctx.storage.sql.exec("SELECT 1 FROM library WHERE target=?", target).toArray().length
    ) request = { ...request, edits: { ...edits, choice: null } };
    const state = this.writePreferences(request);
    if (state !== previous) this.publishPreferences(target, state);
    return state;
  }
  trackState(target: string, epoch = this.epoch) {
    this.current(epoch);
    const instrumental = this.kv.get<boolean>("instrumental:" + target);
    const saved = this.song("", target);
    return {
      trackRevision: this.revision(target),
      seasonOverride: this.seasonFor(target),
      lyricPreferences: this.preferencesFor(target),
      readings: this.readingsFor(target),
      instrumental,
      saved: instrumental ? null : saved,
      season:
        instrumental && saved
          ? songSeason("", originalText(saved, saved.source))
          : undefined,
    };
  }
  setInstrumental(target: string, instrumental: boolean, epoch = this.epoch) {
    this.current(epoch);
    // Explicit false overrides a false positive on subsequent plays too.
    return this.ctx.storage.transactionSync(() => {
      const key = "instrumental:" + target;
      if (this.kv.get<boolean>(key) === instrumental)
        return { instrumental, trackRevision: this.revision(target) };
      this.kv.put(key, instrumental);
      return { instrumental, trackRevision: this.bump(target) };
    });
  }
  song(
    id: string,
    target: string,
    epoch = this.epoch,
  ): (Saved & { updated: number; timing?: Timing }) | null {
    this.current(epoch);
    const rows = id
      ? this.ctx.storage.sql.exec(
          "SELECT body,target,updated FROM library WHERE id=?",
          id,
        )
      : this.ctx.storage.sql.exec(
          "SELECT body,target,updated FROM library WHERE target=?",
          target,
        );
    const [r] = rows.toArray();
    if (!r) return null;
    const item: Saved = JSON.parse(String(r.body));
    return {
      ...item,
      target: r.target ? String(r.target) : undefined,
      updated: Number(r.updated),
      timing: r.target ? this.kv.get<Timing>("timing:" + item.id) : undefined,
    };
  }
  // Bind timing data to the exact saved revision, separately from the original text.
  setTiming({ id, target, updated, timing }: TimingUpdate, epoch = this.epoch) {
    this.current(epoch);
    const item = this.song(id, target);
    if (
      !item ||
      item.updated !== updated ||
      item.target !== target ||
      item.timing ||
      item.source === "Texto libre"
    )
      return false;
    const raw = originalText(item, item.source);
    if (
      parseLrc(raw).length ||
      !validTiming(
        timing,
        plan(raw, item.duration, "", item).rows.length,
        item.duration,
      )
    )
      return false;
    const { duration, starts, rests, words, reprises } = timing;
    this.ctx.storage.transactionSync(() => {
      this.kv.put("timing:" + item.id, {
        duration,
        starts,
        rests,
        words,
        reprises,
      });
      this.bump(target);
    });
    return true;
  }
  save(item: Saved, epoch = this.epoch) {
    this.current(epoch);
    const id = item.id || crypto.randomUUID();
    const previous = item.id ? this.song(item.id, "") : null;
    const keepTiming =
      previous?.timing &&
      previous.target === item.target &&
      previous.duration === item.duration &&
      item.source !== "Texto libre" &&
      originalText(item, item.source) ===
        originalText(previous, previous.source);
    const updated = Date.now();
    let lyricPreferences: LyricPreferences | undefined;
    const trackRevision = this.ctx.storage.transactionSync(() => {
      if (!keepTiming) this.kv.delete("timing:" + id);
      if (item.target) {
        lyricPreferences = this.writePreferences({ target: item.target, edits: { choice: null } });
        this.kv.delete("instrumental:" + item.target);
        this.ctx.storage.sql.exec(
          "UPDATE library SET target=NULL WHERE target=? AND id<>?",
          item.target,
          id,
        );
      }
      this.ctx.storage.sql.exec(
        "INSERT OR REPLACE INTO library(id,title,artist,source,target,body,updated) VALUES (?,?,?,?,?,?,?)",
        id,
        item.title,
        item.artist,
        item.source,
        item.target || null,
        JSON.stringify({ ...item, id }),
        updated,
      );
      this.bump();
      if (previous?.target && previous.target !== item.target)
        this.bump(previous.target);
      return item.target ? this.bump(item.target) : undefined;
    });
    if (item.target && lyricPreferences) this.publishPreferences(item.target, lyricPreferences);
    if (item.target && previous && !previous.target) {
      const source = this.readingsFor(id);
      if (source.version)
        this.readings({ target: item.target, imports: source.values });
    }
    return {
      id,
      updated,
      timing: keepTiming ? previous?.timing : undefined,
      trackRevision,
      lyricPreferences,
    };
  }
  remove(id: string, epoch = this.epoch) {
    this.current(epoch);
    this.ctx.storage.transactionSync(() => {
      const [row] = this.ctx.storage.sql
        .exec("DELETE FROM library WHERE id=? RETURNING target", id)
        .toArray();
      if (!row) return;
      this.kv.delete("timing:" + id);
      this.kv.delete("readings:" + id);
      if (this.pronunciation?.target === id) this.pronunciation = undefined;
      this.bump();
      if (row.target) this.bump(String(row.target));
    });
    return true;
  }
  private pending?: Promise<Result>;
  private recent?: Result;
  private last = 0;
  private backoff = 0;
  private generation = 0;
  private commandVersion = 0;
  private expected?: {
    song: Playback;
    action: string;
    until: number;
    seek?: { before: Playback[]; until: number };
  };
  private advancingUntil = 0;
  private advancingFrom = "";
  private sampleInterval = 900;
  private slowUntil = 0;
  private cooldown(response: Response) {
    const seconds = Number(response.headers.get("retry-after")) || 30;
    this.backoff = Date.now() + Math.max(1, seconds) * 1000;
    this.slowUntil = this.backoff + 600_000;
    this.sampleInterval = Math.min(8000, this.sampleInterval * 2);
  }
  // The Worker verifies the cookie and Origin before upgrading the connection.
  fetch(request: Request) {
    if (Number(request.headers.get("X-Yomi-Epoch")) !== this.profileEpoch())
      return new Response(null, { status: 401 });
    const expires = Number(request.headers.get("X-Yomi-Expires"));
    const tag = request.headers.get("X-Yomi-Session");
    if (
      !tag || !(expires > Date.now()) ||
      request.headers.get("Upgrade")?.toLowerCase() !== "websocket"
    )
      return new Response(null, { status: 403 });
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [tag]);
    server.serializeAttachment(expires);
    return new Response(null, { status: 101, webSocket: client });
  }
  private live(ws: WebSocket) {
    if (ws.readyState !== WebSocket.OPEN) return false;
    if (ws.deserializeAttachment() > Date.now()) return true;
    ws.close(1008, "Session expired");
    return false;
  }
  private notify(event: object, except?: WebSocket) {
    const message = JSON.stringify(event);
    for (const ws of this.ctx.getWebSockets()) {
      if (ws === except) continue;
      try {
        if (this.live(ws)) ws.send(message);
      } catch {
        /* A phone can disconnect during a broadcast. */
      }
    }
  }
  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    this.profileEpoch();
    if (!this.live(ws)) return;
    if (typeof message !== "string" || message.length > 512) {
      ws.close(1008, "Invalid playback request");
      return;
    }
    let packet: { seq: string; id: string; action?: string; position?: number };
    try {
      packet = JSON.parse(message);
    } catch {
      ws.close(1008, "Invalid message");
      return;
    }
    if (
      typeof packet?.seq !== "string" ||
      !/^\d{1,12}$/.test(packet.seq) ||
      typeof packet.id !== "string" ||
      !/^(?:[a-zA-Z0-9]{22})?$/.test(packet.id)
    ) {
      ws.close(1008, "Invalid request");
      return;
    }
    const { seq, id: track, action, position } = packet;
    if (action !== undefined) {
      const valid =
        track &&
        typeof action === "string" &&
        playbackCommand(action, position ?? NaN, Infinity);
      const status = valid
        ? await this.command(action, position ?? NaN, track).catch(() => 502)
        : 400;
      if (this.live(ws)) ws.send(JSON.stringify({ seq, status }));
      return;
    }
    try {
      const data = await this.snapshot(ws);
      if (!this.live(ws)) return;
      const state =
        data.song && data.song.id !== track
          ? this.trackState(data.song.id)
          : undefined;
      ws.send(JSON.stringify({ seq, data, state }));
    } catch {
      if (this.live(ws))
        ws.send(
          JSON.stringify({
            seq,
            data: { connected: true, error: true, retry: 5000 },
          }),
        );
    }
  }
  webSocketClose(ws: WebSocket) {
    if (ws.readyState === WebSocket.OPEN) ws.close(1000);
  }
  private get kv() {
    return this.ctx.storage.kv;
  }
  // This public ID is the only Spotify configuration shared by the two players.
  spotifyClient() {
    return this.kv.get<Connection>("connection")?.client ?? this.kv.get<string>("client-id");
  }
  logout(tag: string) {
    if (this.kv.get<Pending>("oauth")?.tag === tag) this.kv.delete("oauth");
    for (const ws of this.ctx.getWebSockets(tag)) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.serializeAttachment(0);
        ws.close(1008, "Signed out");
      }
    }
  }
  async start(client: string, tag: string, guest: boolean, epoch: number) {
    const verifier = random(),
      state = (guest ? "g." : "") + random();
    const challenge = base64(
      await crypto.subtle.digest("SHA-256", bytes(verifier)),
    );
    this.current(epoch);
    const expires = Date.now() + 600000;
    this.kv.put("oauth", {
      client,
      verifier,
      tag,
      state,
      expires,
    });
    await this.wake(expires);
    return (
      "https://accounts.spotify.com/authorize?" +
      new URLSearchParams({
        client_id: client,
        response_type: "code",
        redirect_uri: callback,
        state,
        scope: "user-read-currently-playing user-modify-playback-state",
        code_challenge: challenge,
        code_challenge_method: "S256",
        ...(guest ? { show_dialog: "true" } : {}),
      })
    );
  }
  private async token(fields: Record<string, string>) {
    return fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      body: new URLSearchParams(fields),
      signal: AbortSignal.timeout(8000),
    });
  }
  // An installed iOS app can return from Spotify in a separate Safari session.
  // Keep the code server-side until that browser proves the same password.
  handoff(state: string, code: string) {
    this.profileEpoch();
    const p = this.kv.get<Pending>("oauth");
    if (!p || !code || p.expires <= Date.now() || p.state !== state || p.handoff)
      return;
    const ticket = random();
    this.kv.put("oauth", { ...p, handoff: { ticket, code } });
    return ticket;
  }
  async finish(reply: { state: string; code: string; tag: string } | { ticket: string }) {
    this.profileEpoch();
    const p = this.kv.get<Pending>("oauth");
    if (!p || p.expires <= Date.now()) return false;
    let code: string;
    if ("ticket" in reply) {
      if (!p.handoff || p.handoff.ticket !== reply.ticket) return false;
      code = p.handoff.code;
    } else {
      if (p.handoff || !reply.state || p.state !== reply.state || p.tag !== reply.tag)
        return false;
      code = reply.code;
    }
    this.kv.delete("oauth");
    if (!code) return false;
    const gen = this.generation;
    const response = await this.token({
      grant_type: "authorization_code",
      code,
      client_id: p.client,
      code_verifier: p.verifier,
      redirect_uri: callback,
    });
    if (!response.ok) return false;
    const t = await response.json<any>();
    this.profileEpoch();
    if (!t.refresh_token || !t.access_token || gen !== this.generation)
      return false;
    this.reset();
    this.eraseAfter = 0;
    this.kv.delete("erase-after");
    this.kv.put("client-id", p.client);
    await this.remember({
      client: p.client,
      access: t.access_token,
      controls: String(t.scope || "")
        .split(" ")
        .includes("user-modify-playback-state"),
      refresh: t.refresh_token,
      expires: Date.now() + 1000 * t.expires_in,
    });
    return true;
  }
  private reset() {
    this.generation++;
    this.refreshing = undefined;
    this.trains.clear();
    this.recent = undefined;
    this.pending = undefined;
    this.expected = undefined;
    this.advancingUntil = 0;
    this.backoff = 0;
    this.kv.delete("connection");
    this.kv.delete("oauth");
  }
  private epoch: number;
  private eraseAfter: number;
  private refreshing?: Promise<Connection | null | undefined>;
  // A page loaded before a reset must never refill the new library with
  // an offline queue. Check in the same turn as the actual read or write.
  profileEpoch() {
    if (this.eraseAfter && Date.now() >= this.eraseAfter) this.eraseProfile();
    return this.epoch;
  }
  private current(expected: number) {
    if (expected !== this.profileEpoch()) throw new Error("YOMI_STALE_PROFILE");
  }
  private eraseProfile() {
    const client = this.spotifyClient();
    if (client) this.kv.put("client-id", client);
    const next = this.epoch + 1;
    clearProfile(this.ctx.storage, next);
    this.epoch = next;
    this.eraseAfter = 0;
    this.reset();
    this.pronunciation = undefined;
    this.lyricCache = undefined;
    this.displayCache = undefined;
    this.preference = undefined;
    this.advancingFrom = "";
    this.last = 0;
    this.notify({ type: "cleared", epoch: next });
    for (const ws of this.ctx.getWebSockets()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.serializeAttachment(0);
        ws.close(1000, "Profile cleared");
      }
    }
    // A previously scheduled alarm is harmless. It checks persisted state
    // again on wake, so it cannot affect a new connection.
    return next;
  }
  disconnect(epoch: number) {
    this.current(epoch);
    return this.eraseProfile();
  }
  // A Durable Object has one alarm. Never move an earlier job or deletion
  // deadline into the future to accommodate an authorization check.
  private async wake(at: number) {
    const alarm = await this.ctx.storage.getAlarm();
    if (alarm === null || alarm > at) await this.ctx.storage.setAlarm(at);
  }
  private async remember(c: Connection) {
    c.checkAt = Date.now() + permissionCheck;
    this.kv.put("connection", c);
    await this.wake(c.checkAt);
  }
  // A slow playback response may arrive after a refresh has rotated both
  // tokens. Writing the old pair back would falsely trigger invalid_grant.
  private expireAccess(used: Connection) {
    const latest = this.kv.get<Connection>("connection");
    if (latest && latest.access === used.access && latest.refresh === used.refresh)
      this.kv.put("connection", { ...latest, expires: 0 });
  }
  private async renew(c: Connection) {
    if (this.refreshing) return this.refreshing;
    const task = this.refreshToken(c, this.generation);
    this.refreshing = task;
    try { return await task; }
    finally { if (this.refreshing === task) this.refreshing = undefined; }
  }
  private async refreshToken(c: Connection, generation: number): Promise<Connection | null | undefined> {
    // Never infer a revocation from a timeout, a 403 on playback, a rate
    // limit, a malformed response or an expired one-hour access token.
    let response: Response | undefined;
    type TokenReply = { error?: string; access_token?: string; refresh_token?: string; expires_in?: number };
    let body: TokenReply | null = null;
    try {
      response = await this.token({
        grant_type: "refresh_token",
        refresh_token: c.refresh,
        client_id: c.client,
      });
      body = await response.json<TokenReply>();
    } catch { /* Retry transient errors without starting a deletion window. */ }
    if (generation !== this.generation) return null;
    if (response?.status === 400 && body?.error === "invalid_grant") {
      this.kv.put("client-id", c.client);
      this.reset();
      this.eraseAfter = Date.now() + reconnectWindow;
      this.kv.put("erase-after", this.eraseAfter);
      this.ctx.storage.sql.exec("DELETE FROM alignment WHERE job IS NOT NULL");
      this.notify({ type: "permission", eraseAfter: this.eraseAfter });
      await this.wake(this.eraseAfter);
      return null;
    }
    if (response?.ok && body?.access_token && typeof body.expires_in === "number" && body.expires_in > 0) {
      c.access = body.access_token;
      c.refresh = body.refresh_token || c.refresh;
      c.expires = Date.now() + 1000 * body.expires_in;
      await this.remember(c);
      return c;
    }
    c.checkAt = Date.now() + permissionRetry;
    this.kv.put("connection", c);
    await this.wake(c.checkAt);
    return undefined;
  }
  private async checkPermission() {
    this.profileEpoch();
    if (this.eraseAfter) return this.wake(this.eraseAfter);
    const c = this.kv.get<Connection>("connection");
    if (!c) return;
    if (c.checkAt && c.checkAt > Date.now()) await this.wake(c.checkAt);
    else await this.renew(c);
  }
  reconnect(tag: string, guest: boolean, epoch: number) {
    this.current(epoch);
    const client = this.spotifyClient();
    return client ? this.start(client, tag, guest, epoch) : null;
  }
  private controlling = false;
  async command(action: string, position: number, id: string, epoch = this.epoch) {
    this.current(epoch);
    if (this.controlling) return 409;
    this.controlling = true;
    let announced = false;
    let accepted = false;
    try {
      const c = this.kv.get<Connection>("connection");
      if (!c?.controls) return 401;
      if (this.backoff > Date.now()) return 429;
      // Reuse a fresh, verified track. Never send a seek for a stale track or token.
      const result =
        this.recent?.song &&
        Date.now() - this.last < 1250 &&
        c.expires > Date.now() + 30000
          ? this.recent
          : await this.now();
      if (this.backoff > Date.now()) return 429;
      if (!result.song || result.song.id !== id) return 409;
      const cmd = playbackCommand(action, position, result.song.duration);
      if (!cmd) return 400;
      const current = this.kv.get<Connection>("connection");
      if (!current?.controls) return 401;
      const gen = this.generation;
      announced = true;
      this.notify({
        type: "preview",
        id,
        action,
        position: action === "seek" ? position : undefined,
      });
      const r = await fetch(
        "https://api.spotify.com/v1/me/player/" + cmd.path,
        {
          method: cmd.method,
          headers: { authorization: "Bearer " + current.access },
          signal: AbortSignal.timeout(5000),
        },
      );
      if (gen !== this.generation) return 409;
      if (r.status === 429) this.cooldown(r);
      if (r.status === 401) this.expireAccess(current);
      if (r.ok) {
        accepted = true;
        const at = Date.now();
        if (action === "next" || action === "previous") {
          this.advancingFrom = id;
          this.advancingUntil = at + 1600;
          this.expected = undefined;
          this.recent = undefined;
        } else {
          const prior = result.song;
          const song = {
            ...prior,
            at,
            position:
              action === "seek"
                ? Math.floor(position)
                : Math.min(
                    prior.duration,
                    prior.position + (prior.playing ? at - prior.at : 0),
                  ),
            playing: action === "play" || (action !== "pause" && prior.playing),
          };
          // Keep the pre-seek positions through a queued seek or pause/play.
          // This never extends the guard when only playback state changes.
          let seek = this.expected?.seek;
          if (seek && at >= seek.until) seek = undefined;
          if (action === "seek")
            seek = { before: [prior, ...(seek?.before ?? [])].slice(0, 3), until: at + 2200 };
          this.expected = { song, action, until: at + 1250, seek };
          this.recent = { connected: true, song };
          this.last = at;
        }
      }
      return r.status;
    } finally {
      this.controlling = false;
      if (announced) {
        // A read started before this command cannot repopulate the cache.
        this.commandVersion++;
        this.pending = undefined;
        if (!accepted) {
          this.expected = undefined;
          this.recent = undefined;
        }
        this.notify({ type: "settled", id, action, accepted });
      }
    }
  }
  now(epoch = this.epoch) {
    this.current(epoch);
    return this.snapshot();
  }
  private async snapshot(
    requester?: WebSocket,
  ): Promise<Result & { nextRead?: number }> {
    const received = Date.now();
    // The display belongs to the profile, even when Spotify is idle. Read
    // the cache after any Spotify request so in-flight edits are included.
    const epoch = this.epoch;
    const sample = (result: Result & { nextRead?: number }) => {
      this.current(epoch);
      return { ...result, displayPreferences: this.preferencesFor("display") };
    };
    if (this.eraseAfter) return sample({ connected: false, eraseAfter: this.eraseAfter });
    if (this.backoff > Date.now())
      return sample({ connected: true, retry: this.backoff - Date.now(), error: true, forbidden: this.recent?.forbidden });
    const gen = this.generation;
    if (received >= this.slowUntil) this.sampleInterval = 900;
    let publish = false,
      newTrack = false;
    const ttl =
      this.sampleInterval > 900
        ? this.sampleInterval
        : this.advancingUntil > received
          ? 320
          : this.expected && this.last < this.expected.until
            ? 400
            : 850;
    if (!this.recent || Date.now() - this.last >= ttl) {
      const version = this.commandVersion;
      const task = (this.pending ??= this.read(gen));
      try {
        const result = await task;
        if (gen !== this.generation) return sample({ connected: false, eraseAfter: this.eraseAfter || undefined });
        if (version !== this.commandVersion) return this.snapshot(requester);
        if (this.pending === task) {
          const before = this.recent?.song;
          const next = result.song;
          const expected = this.expected;
          if (
            expected &&
            next?.id === expected.song.id &&
            ((expected.seek && received < expected.seek.until &&
              seekEcho(next, expected.song, expected.seek.before)) ||
              (expected.action !== "seek" && received < expected.until &&
                next.playing !== expected.song.playing))
          ) {
            // Judge the sample when requested. A slow GET can finish after
            // the guard expires and would otherwise rewind every device.
            result.song = expected.song;
          } else this.expected = undefined;
          this.recent = result;
          this.last = Date.now();
          newTrack = before?.id !== result.song?.id;
          if (this.advancingUntil && next && next.id !== this.advancingFrom)
            this.advancingUntil = 0;
          publish = !!requester && !this.controlling && !result.error;
        }
      } finally {
        if (this.pending === task) this.pending = undefined;
      }
    }
    if (!this.recent) return sample({ connected: true, error: true, retry: 1000 });
    const interval =
      this.advancingUntil > Date.now()
        ? 380
        : this.expected && Date.now() < this.expected.until
          ? 510
          : this.recent.song?.playing
            ? 900
            : this.recent.song
              ? 1250
              : 2500;
    const data = sample({
      ...this.recent,
      carriage: this.recent.song
        ? this.trains.forTrack(this.recent.song.id, Date.now())
        : undefined,
      nextRead: Math.max(
        350,
        Math.max(
          interval,
          this.sampleInterval > 900 ? this.sampleInterval : 0,
        ) -
          (Date.now() - this.last),
      ),
      // Spotify playback is cached briefly, but lyric writes must be visible immediately.
      trackRevision: this.recent.song
        ? this.revision(this.recent.song.id)
        : undefined,
      readingVersion: this.recent.song
        ? this.readingsFor(this.recent.song.id).version
        : undefined,
      lyricPreferences: this.recent.song
        ? this.preferencesFor(this.recent.song.id)
        : undefined,
      seasonOverride: this.recent.song
        ? this.seasonFor(this.recent.song.id)
        : undefined,
      controls: !!this.kv.get<Connection>("connection")?.controls,
      serverTime: Date.now(),
      processing: Date.now() - received,
    });
    // The first visible device to sample Spotify feeds every other device.
    // No playback polling runs when the last foreground client leaves.
    if (publish && this.ctx.getWebSockets().length > 1) {
      const state =
        newTrack && data.song ? this.trackState(data.song.id) : undefined;
      this.notify({ type: "sample", data, state }, requester);
    }
    return data;
  }
  private async read(gen: number): Promise<Result> {
    let c = this.kv.get<Connection>("connection");
    if (!c) return { connected: false, eraseAfter: this.eraseAfter || undefined };
    if (c.expires < Date.now() + 30000) {
      const refreshed = await this.renew(c);
      if (gen !== this.generation || refreshed === null)
        return { connected: false, eraseAfter: this.eraseAfter || undefined };
      if (!refreshed) return { connected: true, error: true, retry: 10000 };
      c = refreshed;
    }
    const start = Date.now();
    const r = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        headers: { authorization: "Bearer " + c.access },
        signal: AbortSignal.timeout(5500),
      },
    );
    const at = (start + Date.now()) / 2;
    if (gen !== this.generation) return { connected: false };
    if (r.status === 204) return { connected: true, song: null };
    if (!r.ok) {
      if (r.status === 401) this.expireAccess(c);
      if (r.status === 429) this.cooldown(r);
      else this.backoff = Date.now() + (r.status === 403 ? 30000 : 5000);
      const retry = this.backoff - Date.now();
      return { connected: true, error: true, forbidden: r.status === 403, retry };
    }
    const p = await r.json<any>(),
      item = p.item;
    if (!item?.id || p.currently_playing_type !== "track")
      return { connected: true, song: null };
    return {
      connected: true,
      song: {
        id: item.id,
        title: item.name,
        artist: item.artists[0]?.name || "",
        album: item.album?.name || "",
        duration: item.duration_ms,
        position: p.progress_ms ?? 0,
        playing: p.is_playing,
        image:
          item.album?.images?.[1]?.url || item.album?.images?.[0]?.url || "",
        imageLarge: item.album?.images?.[0]?.url,
        at,
      },
    };
  }
}
async function lyrics(req: Request) {
  const body = await req.json<{
    id?: number;
    q?: string;
    title?: string;
    artist?: string;
    includeInstrumentals?: boolean;
  }>().catch(() => null);
  if (!body) return new Response(null, { status: 400 });
  const { id } = body;
  let path: string;
  if (id !== undefined) {
    if (!validLyricChoice(id)) return new Response(null, { status: 400 });
    path = "get/" + id;
  } else {
    const params = new URLSearchParams();
    if (body.q) params.set("q", String(body.q).slice(0, 180));
    else {
      if (!body.title || !body.artist) return new Response(null, { status: 400 });
      params.set("track_name", String(body.title).slice(0, 180));
      params.set("artist_name", String(body.artist).slice(0, 180));
    }
    path = "search?" + params;
  }
  const r = await fetch("https://lrclib.net/api/" + path, {
    headers: providerHeaders,
    signal: AbortSignal.timeout(4200),
  });
  if (id !== undefined && r.status === 404) return Response.json([]);
  if (!r.ok)
    return new Response(null, { status: r.status === 429 ? 429 : 502 });
  type LrclibRecord = {
    id: number; trackName: string; artistName: string; albumName: string;
    duration: number; instrumental: boolean; syncedLyrics: string | null;
    plainLyrics: string | null; hasWordSync?: boolean; lyricsfile?: unknown;
  };
  const results = id === undefined
    ? await r.json<LrclibRecord[]>()
    : [await r.json<LrclibRecord>()];
  return Response.json(
    results
      .filter((x) => id === undefined || x?.id === id)
      .filter((x) =>
        x.instrumental === true
          ? body.includeInstrumentals === true
          : x.syncedLyrics?.trim() || x.plainLyrics?.trim(),
      )
      .slice(0, 20)
      .map((x) => ({
        id: x.id,
        title: x.trackName,
        artist: x.artistName,
        album: x.albumName,
        duration: x.duration * 1000,
        instrumental: x.instrumental === true,
        synced: lrclibLrc(x.syncedLyrics, x.hasWordSync === true ? x.lyricsfile : undefined),
        plain: x.plainLyrics,
      })),
  );
}
async function route(req: Request, env: Secrets): Promise<Response> {
  const url = new URL(req.url),
    path = url.pathname,
    post = req.method === "POST";
  if (url.origin !== origin)
    return new Response(null, { status: 403 });
  if (!env.PASSWORD || env.PASSWORD.length < 16)
    return new Response(null, { status: 503 });
  if (!post && req.method !== "GET" && req.method !== "HEAD")
    return new Response(null, { status: 405 });
  if (post && req.headers.get("origin") !== origin)
    return new Response(null, { status: 403 });
  if (
    post &&
    Number(
      req.headers.get("content-length") ??
        (["/logout", "/api/authorize", "/api/disconnect"].includes(path) ||
        (path === "/api/connect" && url.searchParams.get("view") === "guest")
          ? 0
          : Infinity),
    ) >
      (path === "/api/save"
        ? 180000
        : path === "/api/align" || path === "/api/readings" || path === "/api/passport"
          ? 100000
          : path === "/api/timing"
            ? 32000
            : 2048)
  )
    return new Response(null, { status: 413 });
  if (path === "/login" && post) {
    const pass = String((await req.formData()).get("password") || "");
    const loginResult = await login(pass, env);
    if (!loginResult) return redirect("/#clave");
    const old = await session(req, env);
    if (old) await env.PLAYER.getByName(old.profile).logout(old.tag);
    const ticket = req.headers.get("Cookie")?.match(
      /(?:^|; *)__Host-yomi-return=([\w-]{43})(?:;|$)/,
    )?.[1];
    if (ticket) {
      const ok = await env.PLAYER.getByName(loginResult.profile).finish({ ticket });
      return redirect(ok ? "/?spotify=ok" : "/?error=spotify", loginResult.cookie, "");
    }
    return redirect("/", loginResult.cookie);
  }
  const asset = (name: string) =>
    env.ASSETS.fetch(new Request(origin + name, { method: req.method }));
  if (!post && ["/privacy", "/privacy/", "/privacy.html"].includes(path))
    return asset("/privacy.html");
  if (
    !post &&
    [
      "/manifest.webmanifest",
      "/access.js",
      "/style.css",
      "/icon-180.png",
      "/icon-192.png",
      "/icon-512.png",
      "/sw.js",
    ].includes(path)
  )
    return asset(path);
  const auth = await session(req, env);
  if (path === "/callback" && req.method === "GET") {
    const state = url.searchParams.get("state") ?? "";
    const code = url.searchParams.get("code") ?? "";
    if (!/^(?:g\.)?[\w-]{43}$/.test(state) || code.length > 2048)
      return redirect("/?error=spotify");
    if (!auth) {
      // A state prefix only routes the one-time handoff. It cannot sign in,
      // read a profile or exchange an authorization code on its own.
      const profile = state.startsWith("g.") ? "guest" : "owner";
      if (profile === "guest" && !guestSecret(env)) return redirect("/?error=spotify");
      const ticket = await env.PLAYER.getByName(profile).handoff(state, code);
      return ticket ? redirect("/", undefined, ticket) : redirect("/?error=spotify");
    }
    const ok = await env.PLAYER.getByName(auth.profile).finish({ state, code, tag: auth.tag });
    return redirect(ok ? "/?spotify=ok" : "/?error=spotify", undefined, "");
  }
  if (!auth) {
    if (path === "/" && !post) return asset("/login.html");
    if (path === "/logout" && post) return redirect("/", "", "");
    return new Response(null, { status: 401 });
  }
  const guest = auth.profile === "guest";
  // Prevent a tab opened under the other login from syncing its local
  // edits, controlling playback or submitting a stale form after a switch.
  if ((path.startsWith("/api/") || path === "/logout") &&
      (url.searchParams.get("view") ?? "owner") !== auth.profile) {
    if (post && ["/logout", "/api/connect", "/api/authorize", "/api/disconnect"].includes(path))
      return redirect("/");
    return new Response(null, { status: 401 });
  }
  const player = env.PLAYER.getByName(auth.profile);
  const epoch = Number(url.searchParams.get("epoch") ?? 0);
  if (!Number.isSafeInteger(epoch) || epoch < 0)
    return new Response(null, { status: 400 });
  if (path === "/logout" && post) {
    await player.logout(auth.tag);
    return redirect("/", "", "");
  }
  if (path === "/api/live" && !post) {
    if (
      req.headers.get("Origin") !== origin ||
      req.headers.get("Upgrade")?.toLowerCase() !== "websocket"
    )
      return new Response(null, { status: 403 });
    return player.fetch(origin + path, {
      headers: {
        Upgrade: "websocket",
        "X-Yomi-Expires": String(auth.expires),
        "X-Yomi-Session": auth.tag,
        "X-Yomi-Epoch": String(epoch),
      },
    });
  }
  if (path === "/api/connect" && post) {
    const client = guest
      ? (await env.PLAYER.getByName("owner").spotifyClient()) ?? (await player.spotifyClient())
      : String((await req.formData()).get("client") || "").trim();
    return client && /^[a-f0-9]{32}$/i.test(client)
      ? redirect(await player.start(client, auth.tag, guest, epoch))
      : redirect("/?error=client");
  }
  if (path === "/api/disconnect" && post) {
    // Old builds submitted an empty form. That must never imply consent
    // to erase a library. Only the explicit confirmation sends this value.
    if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
      return redirect("/");
    const data = await req.json<{ confirm?: string }>().catch(() => null);
    if (data?.confirm !== "erase-profile") return new Response(null, { status: 400 });
    return Response.json({ epoch: await player.disconnect(epoch) });
  }
  if (path === "/api/authorize" && post)
    return redirect((await player.reconnect(auth.tag, guest, epoch)) || "/?error=client");
  if (path === "/api/control" && post) {
    const { action, position, id } = await req.json<{
      action: string;
      position: number;
      id: string;
    }>();
    return Response.json({
      status: await player.command(action, position, id, epoch),
    });
  }
  if (post && ["/api/alternatives", "/api/tempo", "/api/lyrics"].includes(path) &&
      epoch !== await player.profileEpoch()) return new Response(null, { status: 401 });
  if (path === "/api/alternatives" && post) return alternatives(req);
  if (path === "/api/tempo" && post) {
    const { id } = await req.json<{ id?: string }>();
    if (typeof id !== "string" || !/^[a-zA-Z0-9]{22}$/.test(id))
      return new Response(null, { status: 400 });
    return Response.json({ bpm: await recordingTempo(id) });
  }
  if (path === "/api/now" && !post) return Response.json(await player.now(epoch));
  if (path === "/api/library" && !post) {
    const since = url.searchParams.get("since");
    return Response.json(
      await player.library(since === null ? undefined : Number(since), epoch),
    );
  }
  if (path === "/api/passport" && post) {
    const data = await req.json().catch(() => null);
    if (!passportRequest(data)) return new Response(null, { status: 400 });
    if ((data.edition ?? 0) !== passportEdition) return new Response(null, { status: 409 });
    return Response.json(await player.passport(data, epoch));
  }
  if (path === "/api/readings" && post) {
    const data = await req.json<unknown>().catch(() => null);
    if (!readingRequest(data)) return new Response(null, { status: 400 });
    const state = await player.readings(data, epoch);
    return state ? Response.json(state) : new Response(null, { status: 413 });
  }
  if (path === "/api/lyric-preferences" && post) {
    const data = await req.json<unknown>().catch(() => null);
    if (!lyricPreferenceRequest(data)) return new Response(null, { status: 400 });
    return Response.json(await player.lyricPreferences(data, epoch));
  }
  if (path === "/api/season" && post) {
    const body = await req
      .json<{ target?: unknown; season?: unknown }>()
      .catch(() => null);
    if (
      typeof body?.target !== "string" ||
      !/^[a-zA-Z0-9]{22}$/.test(body.target) ||
      (body.season !== null && !isSeason(body.season))
    )
      return new Response(null, { status: 400 });
    return Response.json(await player.setSeason(body.target, body.season, epoch));
  }
  if (path === "/api/instrumental" && post) {
    const { target, instrumental } = await req.json<{
      target: string;
      instrumental: boolean;
    }>();
    if (
      typeof target !== "string" ||
      !/^[a-zA-Z0-9]{22}$/.test(target) ||
      typeof instrumental !== "boolean"
    )
      return new Response(null, { status: 400 });
    return Response.json(await player.setInstrumental(target, instrumental, epoch));
  }
  if (path === "/api/song" && post) {
    const { id, target, withStatus } = await req.json<{
      id?: string;
      target?: string;
      withStatus?: boolean;
    }>();
    if (withStatus && target && /^[a-zA-Z0-9]{22}$/.test(target))
      return Response.json(await player.trackState(target, epoch));
    return Response.json(
      await player.song(String(id || ""), String(target || ""), epoch),
    );
  }
  if (path === "/api/align" && post) {
    const { track, key, measured } = await req.json<{
      track?: RequestTrack;
      key?: string;
      measured?: Timing;
    }>();
    if (typeof key === "string" && /^[\w-]{43}$/.test(key))
      return Response.json(await player.alignment(epoch, key));
    if (
      !track ||
      !validTrack(track) ||
      (measured && !validTiming(measured, track.lines.length, track.duration))
    )
      return new Response(null, { status: 400 });
    const hash = base64(
      await crypto.subtle.digest(
        "SHA-256",
        bytes(JSON.stringify([track.target, track.duration, track.lines])),
      ),
    );
    return Response.json(await player.alignment(epoch, hash, track, measured));
  }
  if (path === "/api/timing" && post) {
    const update = await req.json<TimingUpdate>();
    if (
      !update ||
      !/^[a-f0-9-]{36}$/.test(update.id) ||
      !/^[a-zA-Z0-9]{22}$/.test(update.target) ||
      !Number.isSafeInteger(update.updated)
    )
      return new Response(null, { status: 400 });
    const saved = await player.setTiming(update, epoch);
    return Response.json({ saved }, { status: saved ? 200 : 409 });
  }
  if (path === "/api/remove" && post) {
    const { id } = await req.json<{ id: string }>();
    return Response.json(await player.remove(String(id), epoch));
  }
  if (path === "/api/save" && post) {
    const x = await req.json<Saved>();
    const trim = (s: unknown) =>
      typeof s === "string" ? s.trim().slice(0, 240) : "";
    const item = {
      id: trim(x.id),
      title: trim(x.title),
      artist: trim(x.artist),
      album: trim(x.album),
      source: trim(x.source),
      duration: Number(x.duration) || 0,
      target: trim(x.target),
      synced: typeof x.synced === "string" ? x.synced : "",
      plain: typeof x.plain === "string" ? x.plain : "",
    };
    if (
      !item.title ||
      (!item.synced && !item.plain) ||
      (item.id && !/^[a-f0-9-]{36}$/.test(item.id)) ||
      (item.target && !/^[a-zA-Z0-9]{22}$/.test(item.target))
    )
      return new Response(null, { status: 400 });
    return Response.json(await player.save(item, epoch));
  }
  if (path === "/api/lyrics" && post) return lyrics(req);
  if (!post) {
    const response = await asset(path === "/" ? "/index.html" : url.pathname);
    if (response.headers.get("Content-Type")?.startsWith("text/html")) {
      const current = await player.profileEpoch();
      if (guest || current)
        return new HTMLRewriter()
          .on("html", { element(el) {
            if (guest) el.setAttribute("data-profile", "guest");
            if (current) el.setAttribute("data-epoch", String(current));
          } })
          .transform(response);
    }
    return response;
  }
  return new Response(null, { status: 404 });
}
export default {
  async fetch(req: Request, env: Secrets) {
    let r: Response;
    try {
      r = await route(req, env);
    } catch (err) {
      // Existing clients already discard local state and reload on 401.
      const stale = err instanceof Error && err.message.includes("YOMI_STALE_PROFILE");
      r = new Response(null, { status: stale ? 401 : 502 });
    }
    if (r.webSocket) return r;
    const h = new Headers(r.headers);
    h.set(
      "Cache-Control",
      r.ok &&
        (/^\/(?:kana|word-effects)-[\w-]+\.js$/.test(new URL(req.url).pathname) ||
          /^\/(app\.js|access\.js|style\.css)\?v=[a-f0-9]{16}$/.test(
            new URL(req.url).pathname + new URL(req.url).search,
          ))
        ? "private,max-age=31536000,immutable"
        : "private,no-store",
    );
    h.set("Referrer-Policy", "same-origin");
    h.set("X-Robots-Tag", "noindex, nofollow");
    h.set("X-Content-Type-Options", "nosniff");
    h.set(
      "Content-Security-Policy",
      `default-src 'self'; connect-src 'self' ${origin.replace("https:", "wss:")}; img-src 'self' https://i.scdn.co; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self' https://accounts.spotify.com`,
    );
    return new Response(r.body, { headers: h, status: r.status });
  },
};
