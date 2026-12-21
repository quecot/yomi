import { profilePath } from "./profile";
import type { Song } from "./timing";
import type { Carriage } from "./boarding";
import type { Season } from "./daylight";
import type { ReadingState } from "./reading-state";
import type { LyricPreferences } from "./lyric-preferences";
import type { PassportDelta } from "./passport-state";

export type PlaybackEvent<State> =
  | { type: "cleared"; epoch: number }
  | { type: "permission"; eraseAfter: number }
  | ({ type: "passport" } & PassportDelta)
  | { type: "readings"; target: string; state: ReadingState }
  | { type: "lyric-preferences"; target: string; state: LyricPreferences }
  | { type: "preview"; id: string; action: string; position?: number }
  | { type: "settled"; id: string; action: string; accepted: boolean }
  | { type: "sample"; data: Snapshot; state?: State };
export type Snapshot = {
  connected: boolean;
  eraseAfter?: number;
  controls?: boolean;
  song?: Song | null;
  carriage?: Carriage;
  serverTime: number;
  processing?: number;
  error?: boolean;
  forbidden?: boolean;
  retry?: number;
  nextRead?: number;
  trackRevision?: number;
  readingVersion?: number;
  lyricPreferences?: LyricPreferences;
  displayPreferences?: LyricPreferences;
  seasonOverride?: Season | null;
};

// A control supersedes an outstanding sample. Never replay a command on reconnect.
export function playbackChannel<State>(
  receive: (event: PlaybackEvent<State>) => void,
  onOpen?: (reconnected: boolean) => void,
) {
  let socket: WebSocket | undefined;
  let opened = false;
  let reconnectAt = 0;
  let sequence = 0;
  type Reply =
    | { seq: string; data: Snapshot; state?: State }
    | { seq: string; status: number };
  let pending: ((reply: Reply | null) => void) | undefined;
  function close() {
    const old = socket;
    socket = undefined;
    pending?.(null);
    old?.close();
  }
  function connect() {
    if (socket || Date.now() < reconnectAt || typeof WebSocket === "undefined")
      return;
    try {
      const ws = new WebSocket("wss://" + location.host + profilePath("/api/live"));
      socket = ws;
      ws.onopen = () => {
        if (socket !== ws) return;
        onOpen?.(opened);
        opened = true;
      };
      ws.onmessage = ({ data }) => {
        if (socket !== ws) return;
        let packet;
        try {
          packet = JSON.parse(data);
        } catch {
          return;
        }
        if (packet.type) receive(packet);
        else if (packet.seq === String(sequence)) pending?.(packet);
      };
      ws.onclose = () => {
        if (socket !== ws) return;
        socket = undefined;
        reconnectAt = Date.now() + 10_000;
        pending?.(null);
      };
    } catch {
      reconnectAt = Date.now() + 10_000;
    }
  }
  function send(payload: object, signal?: AbortSignal) {
    connect();
    const ws = socket;
    if (!ws || ws.readyState !== 1 || signal?.aborted) return null;
    return new Promise<Reply | null>((resolve) => {
      const abort = () => finish(null);
      const finish = (packet: Reply | null) => {
        if (pending === finish) pending = undefined;
        signal?.removeEventListener("abort", abort);
        window.clearTimeout(timer);
        resolve(packet);
      };
      const timer = window.setTimeout(
        () => {
          reconnectAt = Date.now() + 10_000;
          close();
        },
        signal ? 4000 : 12000,
      );
      signal?.addEventListener("abort", abort, { once: true });
      pending = finish;
      try {
        ws.send(JSON.stringify({ seq: String(++sequence), ...payload }));
      } catch {
        close();
      }
    });
  }
  async function read(id: string, signal: AbortSignal) {
    const reply = await send({ id }, signal);
    return reply && "data" in reply ? reply : null;
  }
  function command(id: string, cmd: { action: string; position?: number }) {
    const sent = send({ id, ...cmd });
    if (!sent) return null;
    return sent.then((reply) => {
      // An acknowledgment lost in transit does not mean Spotify missed the tap.
      if (!reply || !("status" in reply))
        throw new Error("Missing acknowledgment");
      return reply;
    });
  }
  // A saved text can receive preferences and corrections without querying Spotify.
  function listen() {
    connect();
    return socket?.readyState === 1;
  }
  return { read, command, close, listen };
}
