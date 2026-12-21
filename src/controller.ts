import { hasKanji, type Segment } from "./readings";
import { lyricLines, textNodes, touchesLyrics } from "./spotify-adapter";

interface Entry {
  source: string;
  wrapper: HTMLElement;
  line: HTMLElement;
}
interface Options {
  document: Document;
  convert: (text: string) => Promise<Segment[]>;
  active: () => boolean;
  onError?: (error: unknown) => void;
  debounceMs?: number;
}

export class LyricsController {
  private entries = new Map<Text, Entry>();
  private processed = new WeakMap<HTMLElement, string>();
  private observer: MutationObserver;
  private timer?: ReturnType<typeof setTimeout>;
  private generation = 0;
  private enabled = false;
  private disposed = false;
  private failed = false;

  constructor(private options: Options) {
    this.observer = new options.document.defaultView!.MutationObserver(
      (records) => {
        if (records.some(touchesLyrics)) this.refresh();
      },
    );
    this.observer.observe(options.document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.failed = false;
    this.restore();
    this.refresh();
  }

  trackChanged(): void {
    this.failed = false;
    this.restore();
    this.refresh();
  }

  refresh(): void {
    this.generation++;
    clearTimeout(this.timer);
    if (!this.disposed)
      this.timer = setTimeout(
        () => void this.scan(),
        this.options.debounceMs ?? 60,
      );
  }

  private release(node: Text, entry: Entry): void {
    if (node.parentNode && node.data === "") node.data = entry.source;
    entry.wrapper.remove();
    this.entries.delete(node);
    this.processed.delete(entry.line);
    if (![...this.entries.values()].some((other) => other.line === entry.line))
      entry.line.removeAttribute("data-furigana-line");
  }

  private restore(): void {
    this.generation++;
    for (const [node, entry] of this.entries) this.release(node, entry);
    this.processed = new WeakMap();
    this.observer.takeRecords();
  }

  private reconcile(): void {
    for (const [node, entry] of this.entries) {
      if (
        !node.isConnected ||
        !entry.wrapper.isConnected ||
        node.parentNode !== entry.wrapper.parentNode ||
        node.data !== ""
      ) {
        this.release(node, entry);
      }
    }
    this.observer.takeRecords();
  }

  private async scan(): Promise<void> {
    if (this.disposed) return;
    this.reconcile();
    if (!this.enabled || !this.options.active()) {
      this.restore();
      return;
    }
    if (this.failed) return;
    const generation = this.generation;
    let batch = 0;
    try {
      for (const line of lyricLines(this.options.document)) {
        const nodes = textNodes(line);
        const sources = nodes.map(
          (node) => this.entries.get(node)?.source ?? node.data,
        );
        const source = sources.join("");
        if (!hasKanji(source) || this.processed.get(line) === source) continue;
        const segments = await this.options.convert(source);
        if (this.disposed || generation !== this.generation) return;
        if (
          !line.isConnected ||
          !this.options.active() ||
          nodes.some(
            (node, i) =>
              !line.contains(node) ||
              (this.entries.get(node)?.source ?? node.data) !== sources[i],
          )
        )
          continue;
        if (segments.map((segment) => segment.text).join("") !== source)
          continue;
        let offset = 0;
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i]!;
          const text = sources[i]!;
          const old = this.entries.get(node);
          if (old) this.release(node, old);
          const pieces = sliceSegments(segments, offset, offset + text.length);
          offset += text.length;
          if (!pieces.some((piece) => piece.reading)) continue;
          const wrapper = this.options.document.createElement("span");
          wrapper.dataset.spotifyFurigana = "";
          wrapper.setAttribute("aria-label", text);
          for (const piece of pieces) {
            if (!piece.reading) {
              wrapper.append(piece.text);
              continue;
            }
            const ruby = this.options.document.createElement("ruby");
            ruby.append(piece.text);
            const rt = this.options.document.createElement("rt");
            rt.textContent = piece.reading;
            rt.setAttribute("aria-hidden", "true");
            ruby.append(rt);
            wrapper.append(ruby);
          }
          node.after(wrapper);
          node.data = "";
          this.entries.set(node, { source: text, wrapper, line });
          line.dataset.furiganaLine = "";
        }
        this.processed.set(line, source);
        this.observer.takeRecords();
        if (++batch % 4 === 0) {
          await new Promise((resolve) => setTimeout(resolve, 0));
          if (generation !== this.generation) return;
        }
      }
    } catch (error) {
      if (this.disposed || generation !== this.generation) return;
      this.failed = true;
      this.restore();
      this.options.onError?.(error);
    }
  }

  dispose(): void {
    this.disposed = true;
    clearTimeout(this.timer);
    this.restore();
    this.observer.disconnect();
  }
}

function sliceSegments(
  segments: Segment[],
  start: number,
  end: number,
): Segment[] {
  const result: Segment[] = [];
  let offset = 0;
  for (const segment of segments) {
    const next = offset + segment.text.length;
    if (next > start && offset < end)
      result.push({
        text: segment.text.slice(
          Math.max(0, start - offset),
          Math.min(segment.text.length, end - offset),
        ),
        reading: start <= offset && end >= next ? segment.reading : undefined,
      });
    offset = next;
  }
  return result;
}
