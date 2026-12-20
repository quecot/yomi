import { planRests, restAt, restProgress, type Rest } from "./rests";
import type { Line } from "./timing";

// Each third has an integral number of breaths. The dots settle in order,
// always at the same position on a replay, a seek or a remote pause.
export function breath(fraction: number, duration: number, i: number) {
  const part = Math.max(0, Math.min(1, fraction * 3 - i));
  const completion = part * part * (3 - 2 * part);
  const cycles = Math.max(1, Math.round(duration / 7200));
  const phase = fraction * 3 * cycles - i * 0.12;
  const wave = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
  const emphasis = Math.sin(Math.PI * part);
  return {
    completion,
    lift: wave * (0.38 + 0.62 * emphasis) * (1 - completion ** 4),
  };
}

// Keep every existing lyric index valid for seeking, readings and live retiming.
// A cue either occupies a real LRC pause or sits just above the next verse.
export function interludes(lines: HTMLElement) {
  const cues = new Map<Rest, HTMLElement>();
  let intervals: Rest[] = [];
  let current: Rest | undefined;
  let last = -1;

  function reset() {
    for (const node of cues.values()) {
      node.parentElement?.classList.remove("rest-before", "rest-marker");
      node.remove();
    }
    for (const node of lines.querySelectorAll<HTMLElement>(".rest-repeat"))
      node.classList.remove("rest-repeat");
    cues.clear();
    intervals = [];
    current = undefined;
    last = -1;
  }

  function schedule(
    rows: Line[],
    duration: number,
    estimated: boolean,
    anchors?: readonly Line[],
  ) {
    reset();
    intervals = planRests(rows, duration, estimated, anchors);
    for (const rest of intervals) {
      const explicit = rest.marker >= 0;
      const row = lines.children[explicit ? rest.marker : rest.next];
      const cue = document.createElement("span");
      cue.className = "interlude";
      cue.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 3; i++) cue.append(document.createElement("i"));
      row.classList.add(explicit ? "rest-marker" : "rest-before");
      row.append(cue);
      if (explicit)
        for (let i = rest.marker + 1; i < rest.next; i++)
          lines.children[i].classList.add("rest-repeat");
      cues.set(rest, cue);
    }
  }

  function update(ms: number) {
    const next = restAt(intervals, ms);
    if (next !== current) {
      if (current) {
        const old = cues.get(current)!;
        old.classList.remove("counting");
        old.style.removeProperty("--fraction");
      }
      current = next;
      if (current) cues.get(current)!.classList.add("counting");
      last = -1;
    }
    if (!current) return;
    const node = cues.get(current)!;
    const progress = restProgress(current, ms);
    if (progress !== last) {
      node.style.setProperty("--fraction", String(progress));
      for (let index = 0; index < 3; index++) {
        const { lift, completion } = breath(
          progress,
          current.end - current.start,
          index,
        );
        const style = (node.children[index] as HTMLElement).style;
        style.setProperty("--breath", lift.toFixed(3));
        style.setProperty("--lit", completion.toFixed(3));
      }
      last = progress;
    }
    return node;
  }

  return { reset, schedule, update };
}
