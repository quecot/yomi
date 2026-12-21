import { encounterInterval } from "./boarding";
import { portraitName, t } from "./i18n";
import { portraits } from "./passengers/catalogue";
import { finish } from "./passengers/render";
import { drawPortrait } from "./passport-portraits";
import { keyOf, type Encounter } from "./passport-state";
import { reflection, returnDuration, seal } from "./passenger-notice-art";

type Ticket = { entry: Encounter; first: boolean };
const priority = [
  "regular",
  "special",
  "rare",
  "festival",
  "spooky",
  "winter",
  "secret",
];

// Decide against the pre-boarding passport. A debut in an unusual outfit
// still introduces a passenger. Each window earns at most one ticket.
export function encounters(
  entries: Encounter[],
  known: ReadonlyMap<string, Encounter>,
  lastReturn: number,
  concurrent: ReadonlySet<string> = new Set(),
) {
  const fresh: Ticket[] = [];
  const saved = Array.from(known.values());
  // A quick skip can overtake the upload of the preceding discovery.
  // A delayed carriage on a second song must not issue more tickets.
  const recent = saved.filter(
    (p) => entries.length && Math.abs(entries[0].at - p.at) < encounterInterval,
  );
  const blocked = recent.some((p) => p.track !== entries[0].track);
  let reunion: Encounter | undefined;
  let best = 0;
  if (blocked) return { fresh, reunion, blocked };
  for (const entry of entries) {
    const key = keyOf(entry);
    const old = known.get(key);
    // A second device may have stamped these same windows just before us.
    if (
      !old ||
      (concurrent.has(key) &&
        old.track === entry.track &&
        Math.abs(entry.at - old.at) < 5_000)
    ) {
      fresh.push({
        entry,
        first: !saved.some((p) => p.id === entry.id && p.look !== entry.look),
      });
    } else {
      const score = priority.indexOf(finish(entry, entry.look));
      if (score > best) {
        best = score;
        reunion = entry;
      }
    }
  }
  if (
    reunion &&
    (fresh.length ||
      reunion.at - lastReturn < encounterInterval ||
      recent.length)
  )
    reunion = undefined;
  return { fresh, reunion, blocked };
}

function title({ entry, first }: Ticket) {
  const { id, look } = entry;
  const face = portraits[id];
  const character = portraitName(face.name);
  if (!look) return first ? character : character + " · " + t("Original");
  const outfit = portraitName(
    look === 5 ? face.festive : face.variants[look - 1],
  );
  return first && !outfit.toLowerCase().includes(character.toLowerCase())
    ? character + " · " + outfit
    : outfit;
}
function label({ entry, first }: Ticket) {
  if (first) return t("Nuevo pasajero");
  if (entry.look !== 5) return t("Nuevo diseño");
  return finish(entry, entry.look) === "winter"
    ? t("Diseño de Navidad")
    : t("Diseño de temporada");
}

const fullTitle = (entry: Encounter) => title({ entry, first: entry.look !== 0 });
const announcement = (item: Ticket) => label(item) + " · " + fullTitle(item.entry);

function art(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

// The window occupies 40 × 32 units. Give the glints a transparent margin
// without changing the layout or the apparent size of the passenger.
const ticketWidth = 60;
function ticketWindow() {
  const canvas = art(ticketWidth * 5, ticketWidth * 4);
  canvas.style.scale = String(ticketWidth / 40);
  canvas.style.pointerEvents = "none";
  return canvas;
}

export function passengerNotice(
  reduced: MediaQueryList,
  open: (id: Encounter["id"], look: number) => void,
  { unread, tickets }: {
    unread: ReadonlySet<string>;
    tickets: ReadonlyMap<string, Encounter>;
  },
) {
  const byId = (id: string) => document.getElementById(id)!;
  const toggle = byId("tools-toggle");
  const library = byId("library");
  const passports = byId("open-passport");
  const nav = toggle.parentElement!;
  const header = nav.parentElement!;
  const card = document.createElement("div");
  card.id = "ride-ticket";
  // Keep both buttons inside the toolbar. An outside pointerdown collapses
  // it before iOS dispatches the tap, even if the target is visually inside.
  const peeks = document.createElement("div");
  peeks.id = "ride-peeks";
  const shortcuts = ["ride-peek", "ride-peek-2"].map(id => {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.hidden = true;
    const portrait = ticketWindow();
    button.append(portrait);
    peeks.append(button);
    return { button, portrait };
  });
  toggle.after(peeks);
  const summary = document.createElement("span");
  summary.id = "ride-unread";
  summary.hidden = true;
  const live = document.createElement("span");
  live.className = "ride-announcement";
  live.setAttribute("role", "status");
  live.setAttribute("aria-atomic", "true");
  card.hidden = peeks.hidden = true;
  header.prepend(card, summary, live);
  const cover = byId("art");
  const glint = art(1, 1);
  glint.id = "ride-reflection";
  glint.hidden = true;
  byId("spotify").append(glint);
  let stopReflection: (() => void) | undefined;

  let onboard: Encounter[] = [];
  let items: Ticket[] = [];
  let timer = 0,
    animation = 0;
  let started = 0;

  function focusToolbar() {
    (toggle.hidden ? library : toggle).focus({ preventScroll: true });
  }
  function inspect({ id, look }: Encounter) {
    // The clicked button disappears on read. Leave the dialog a persistent
    // place to restore focus, including when it was the very last ticket.
    focusToolbar();
    dismiss();
    open(id, look);
  }
  // An older encounter can arrive from an offline player. Recheck the
  // winning song, not just the original owner of this window.
  function pendingHere(entry: Encounter) {
    const key = keyOf(entry);
    return unread.has(key) && tickets.get(key)?.track === entry.track;
  }
  function reminder(riders?: Encounter[]) {
    if (riders) onboard = riders;
    if (items.some(item => !pendingHere(item.entry))) {
      dismiss();
      return;
    }
    // Preserve seat identity while a finger is down. If another device
    // reads the left ticket, the left button must never open the right one.
    const current = onboard.map(entry => pendingHere(entry) ? entry : undefined);
    const here = current.filter(Boolean).length;
    const count = unread.size;
    header.toggleAttribute("data-new-ride", count > 0);
    header.toggleAttribute("data-other-rides", count > here);
    passports.toggleAttribute("data-new-ride", count > 0);
    summary.textContent = count ? pendingLabel(count) : "";
    for (const control of [toggle, library]) {
      if (count) control.setAttribute("aria-describedby", summary.id);
      else control.removeAttribute("aria-describedby");
    }
    if (!here && peeks.contains(document.activeElement)) focusToolbar();
    peeks.hidden = !here;
    shortcuts.forEach(({ button, portrait }, i) => {
      const entry = current[i];
      if (!entry && button === document.activeElement) focusToolbar();
      button.hidden = !entry;
      if (!entry) {
        button.onclick = null;
        delete button.dataset.picture;
        button.removeAttribute("aria-label");
        return;
      }
      button.setAttribute("aria-label", t("Ver billete de {name}", {
        name: fullTitle(entry),
      }));
      button.onclick = () => inspect(entry);
      if (button.dataset.picture !== keyOf(entry)) {
        button.dataset.picture = keyOf(entry);
        drawPortrait(portrait, entry.id, entry.look, true, 0, ticketWidth);
      }
    });
  }
  function dismiss() {
    if (card.hidden && glint.hidden) return;
    if (card.contains(document.activeElement)) focusToolbar();
    window.clearTimeout(timer);
    window.cancelAnimationFrame(animation);
    stopReflection?.();
    stopReflection = undefined;
    items = [];
    card.hidden = glint.hidden = true;
    card.replaceChildren();
    live.textContent = "";
    reminder();
  }
  function describe() {
    Array.from(card.children).forEach((button, i) => {
      const item = items[i];
      button.querySelector("small")!.textContent = label(item);
      button.querySelector("strong")!.textContent = items.length > 1
        ? portraitName(portraits[item.entry.id].name)
        : title(item);
      button.setAttribute("aria-label", announcement(item));
    });
    if (items.length) live.textContent = items.map(announcement).join(". ");
  }
  function run(ms: number, draw: (q: number, age: number) => void) {
    started = performance.now();
    let last = -Infinity;
    function tick(now: number) {
      const age = Math.max(0, now - started);
      if (now - last >= 32) {
        last = now;
        draw(
          reduced.matches ? 0.46 : Math.min(1, age / returnDuration),
          reduced.matches ? 0 : age / 1000,
        );
      }
      if (!reduced.matches && age < ms) animation = requestAnimationFrame(tick);
    }
    function expire() {
      if (!card.hidden && (card.matches(":active") || card.contains(document.activeElement))) {
        timer = window.setTimeout(expire, 350);
        return;
      }
      dismiss();
    }
    timer = window.setTimeout(expire, ms);
    tick(started);
  }
  function show(newcomers: Ticket[]) {
    dismiss();
    items = newcomers;
    const pair = items.length > 1;
    card.dataset.paper =
      items[0].entry.look === 3
        ? "gold"
        : items[0].entry.look === 5
          ? "event"
          : items[0].first
            ? "green"
            : "gold";
    card.classList.toggle("pair", pair);
    const windows = items.map((item) => {
      const e = item.entry;
      const button = document.createElement("button");
      button.type = "button";
      button.onclick = () => inspect(e);
      const face = ticketWindow(),
        copy = document.createElement("span");
      copy.append(
        document.createElement("small"),
        document.createElement("strong"),
      );
      button.append(face, copy);
      if (!pair) {
        const stamp = art(144, 144);
        stamp.className = "ride-stamp";
        const pen = stamp.getContext("2d");
        if (pen) {
          pen.translate(72, 72);
          const winter = finish(e, e.look) === "winter";
          seal(
            pen,
            winter,
            65,
            e.look === 3 ? "金色" : winter ? "雪見" : "乗車",
          );
        }
        button.append(stamp);
      }
      card.append(button);
      return face;
    });
    card.hidden = false;
    describe();
    reminder();
    run(4460, (q, age) => {
      windows.forEach((canvas, i) => {
        const { entry } = items[i];
        drawPortrait(canvas, entry.id, entry.look, true, age, ticketWidth);
        const c = canvas.getContext("2d");
        if (!c || q >= 1) return;
        c.save();
        c.translate(canvas.width / 2, canvas.height / 2);
        c.scale(5, 5);
        reflection(c, entry, q);
        c.restore();
      });
    });
  }
  function shine(entry: Encounter) {
    dismiss();
    const c = glint.getContext("2d");
    if (!c) return;
    live.textContent = t("Reencuentro") + " · " + title({ entry, first: true });
    glint.hidden = false;
    let progress = 0;
    // Resizing can move the song between the toolbar and the desktop deck
    // during the notice. Only the toolbar has a thumbnail.
    const draw = (q: number) => {
      progress = q;
      if (!header.contains(cover)) return;
      const bounds = glint.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const { width, height, top } = cover.getBoundingClientRect();
      if (!width || !height || top < 2) {
        c.clearRect(0, 0, glint.width, glint.height);
        return;
      }
      const radius = parseFloat(window.getComputedStyle(cover).borderTopLeftRadius) || 0;
      const pixelsX = Math.round(bounds.width * 4);
      const pixelsY = Math.round(bounds.height * 4);
      if (glint.width !== pixelsX) glint.width = pixelsX;
      if (glint.height !== pixelsY) glint.height = pixelsY;
      c.clearRect(0, 0, pixelsX, pixelsY);
      c.save();
      c.translate(pixelsX / 2, pixelsY / 2);
      c.scale(pixelsX / bounds.width, pixelsY / bounds.height);
      reflection(c, entry, q, { width, height, top, radius });
      c.restore();
    };
    // Also refit the static reflection when reduced motion is on.
    const fit = () => draw(progress);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : undefined;
    observer?.observe(glint);
    window.addEventListener("resize", fit);
    stopReflection = () => {
      observer?.disconnect();
      window.removeEventListener("resize", fit);
      glint.width = glint.height = 1;
    };
    run(returnDuration, draw);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) dismiss();
  });
  window.addEventListener("pagehide", dismiss);
  return {
    show,
    shine,
    dismiss,
    reminder,
    pendingHere,
    hasPendingHere: () => onboard.some(pendingHere),
    leave() {
      onboard = [];
      dismiss();
      reminder();
    },
    relabel() {
      describe();
      reminder();
    },
  };
}

export const pendingLabel = (count: number) =>
  count === 1 ? t("1 diseño por ver") : t("{count} diseños por ver", { count });
