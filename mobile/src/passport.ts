import { t, locale, portraitName } from "./i18n";
import { passportEdition } from "../generated/site";
import { cast, portraits, type Passenger } from "./passengers/catalogue";
import { celebrations, celebrationWindow } from "./passengers/calendar";
import { celebrationHint } from "./passengers/hints";
import type { Arrival } from "./passengers/encounter";
import { carriagePortrait, drawPortrait } from "./passport-portraits";
import { paperGrain, stampTicket, ticketDetails } from "./passport-ticket";
import { passportSync } from "./passport-sync";
import { encounters, passengerNotice, pendingLabel } from "./passenger-notice";
import {
  keyOf,
  slot,
  type Encounter,
  type PassportRequest,
  type PassportDelta,
} from "./passport-state";
import type { sheets } from "./sheets";
import type { Song } from "./timing";

const designs = (id: Passenger) => [
  0,
  ...portraits[id].variants.map((_, i) => i + 1),
  5,
];
const totalDesigns = cast.reduce((n, p) => n + designs(p.id).length, 0);
const number = (id: Passenger) =>
  String(cast.findIndex((p) => p.id === id) + 1).padStart(2, "0");
const name = (id: Passenger, look: number) =>
  portraitName(
    look === 5
      ? portraits[id].festive
      : look === 0
        ? portraits[id].name
        : portraits[id].variants[look - 1],
  );

export function passport(
  sheet: HTMLDialogElement,
  modal: ReturnType<typeof sheets>,
  reduced: MediaQueryList,
  exchange: (request: PassportRequest) => Promise<PassportDelta>,
  foldTools: () => void,
) {
  const el = (id: string) => document.getElementById(id)!;
  const face = el("passenger-face") as HTMLCanvasElement;
  const grid = el("passenger-grid"),
    strip = el("designs");
  const today = document.createElement("p");
  today.id = "passport-today";
  today.hidden = true;
  grid.after(today);
  const sync = passportSync(localStorage, exchange, update, passportEdition);
  const notice = passengerNotice(reduced, (id, variant) => {
    modal.show("passport");
    open(id, variant);
  }, sync);
  let lastReturn = -Infinity;
  const concurrent = new Set<string>();
  const known = (id: Passenger, look: number) =>
    sync.tickets.get(slot(id, look));
  const cells = new Map<Passenger, HTMLButtonElement>();
  let selected: Passenger = cast[0].id;
  let look = 0,
    animation = 0,
    last = 0;
  let printed: Encounter | undefined | null = null;
  let drawFace: ReturnType<typeof carriagePortrait>;
  let textured = false;
  let readInSheet = false;
  let midnight: number | undefined;

  function visible() {
    return sheet.open && !document.hidden ? modal.active() : "";
  }

  function capture(arrival: Arrival, song?: Song) {
    if (
      !song?.playing ||
      song.id !== arrival.id ||
      sheet.open ||
      document.hidden
    )
      return 0;
    const entries = arrival.riders.map((rider) => ({
      ...rider,
      paint: arrival.paint,
      track: song.id,
      title: song.title.slice(0, 512),
      artist: song.artist.slice(0, 256),
      season: arrival.season,
      at: arrival.at,
      zone: new Date(arrival.at).getTimezoneOffset(),
    }));
    const { fresh, reunion, blocked } = encounters(
      entries,
      sync.tickets,
      lastReturn,
      concurrent,
    );
    for (const entry of entries) concurrent.delete(keyOf(entry));
    const sides = blocked ? 0 : sync.discover(entries);
    // Shortcuts belong to these two windows only. On reopening during the
    // same ride restore the shortcuts, without issuing the tickets again.
    notice.reminder(entries);
    // When the initial exchange failed, preserve the offline queue but do
    // not congratulate the owner on designs we may already know remotely.
    if (blocked || !sync.loaded()) return sides;
    const newTickets = fresh.filter(p => notice.pendingHere(p.entry));
    if (newTickets.length) {
      foldTools();
      notice.show(newTickets);
      return newTickets.reduce(
        (mask, p) => mask | (p.entry.side === "left" ? 1 : 2),
        0,
      );
    }
    if (reunion) {
      lastReturn = arrival.at;
      notice.shine(reunion);
      return { id: reunion.id, look: reunion.look, side: reunion.side };
    }
    return sides;
  }

  function makeCell() {
    const cell = document.createElement("button");
    cell.type = "button";
    const picture = document.createElement("canvas");
    picture.width = 180;
    picture.height = 144;
    picture.setAttribute("aria-hidden", "true");
    cell.append(picture);
    return cell;
  }
  function preview(
    cell: HTMLButtonElement,
    id: Passenger,
    variant: number,
    seen: boolean,
  ) {
    const key = slot(id, variant) + (seen ? "+" : "-");
    if (cell.dataset.picture === key) return;
    cell.dataset.picture = key;
    drawPortrait(
      cell.firstElementChild as HTMLCanvasElement,
      id,
      variant,
      seen,
    );
  }

  function passengerList() {
    const active = celebrations(new Date());
    today.hidden = !active.size;
    today.textContent = t("Disponibles por tiempo limitado");
    const passengers = new Set([...sync.tickets.values()].map((t) => t.id))
      .size;
    el("passenger-number").textContent = t("{count} de {total}", {
      count: passengers,
      total: cast.length,
    });
    el("design-number").textContent = t("{count} de {total}", {
      count: sync.tickets.size,
      total: totalDesigns,
    });
    el("passport-empty").hidden = passengers > 0 || sync.status() !== "ready";
    const status = el("passport-status");
    status.hidden = sync.status() === "ready";
    status.textContent =
      sync.status() === "loading"
        ? t("Cargando…")
        : t("Sincronización pendiente");
    for (const { id, name } of cast) {
      let cell = cells.get(id);
      const variants = designs(id);
      const found = variants.filter((n) => known(id, n));
      const unread = found.filter(n => sync.unread.has(slot(id, n)));
      const candidates = unread.length ? unread : found;
      const latest = candidates.reduce(
        (a, b) => (known(id, a)!.at > known(id, b)!.at ? a : b),
        candidates[0] ?? 0,
      );
      if (!cell) {
        cell = makeCell();
        const dots = document.createElement("span");
        dots.setAttribute("aria-hidden", "true");
        for (const _ of variants) dots.append(document.createElement("i"));
        cell.append(dots);
        cells.set(id, cell);
        grid.append(cell);
      }
      const available = active.has(id);
      cell.toggleAttribute("data-today", available);
      if (available) cell.setAttribute("aria-describedby", today.id);
      else cell.removeAttribute("aria-describedby");
      // Show exactly the pending design that tapping the portrait will open.
      if (unread.length) cell.dataset.newRide = unread.length > 1 ? String(unread.length) : "";
      else delete cell.dataset.newRide;
      cell.onclick = () => open(id, !unread.length && available ? 5 : latest);
      cell.setAttribute(
        "aria-label",
        found.length
          ? portraitName(name) +
              ", " +
              t("{count} de {total} diseños", {
                count: found.length,
                total: variants.length,
              }) + (unread.length ? ", " + pendingLabel(unread.length) : "")
          : t("Pasajero {number} por descubrir", { number: number(id) }),
      );
      preview(cell, id, latest, !!found.length);
      const dots = cell.lastElementChild!.children;
      variants.forEach((n, i) =>
        dots[i].classList.toggle("found", !!known(id, n)),
      );
    }
  }

  function open(id: Passenger, variant: number) {
    selected = id;
    look = variant;
    strip.replaceChildren(
      ...designs(id).map((n) => {
        const button = makeCell();
        button.onclick = () => {
          if (look === n) return;
          look = n;
          detail();
        };
        return button;
      }),
    );
    strip.dataset.count = String(strip.children.length);
    el("passenger-heading").textContent = passengerHeading();
    modal.show("passenger");
    detail();
  }

  function hint(ticket?: Encounter) {
    const seasonal = !ticket && look === 5;
    el("blank-label").hidden = seasonal;
    el("seasonal-hint").hidden = !seasonal;
    const period = seasonal && celebrationWindow(selected, new Date());
    el("seasonal-clue").textContent = seasonal
      ? t(celebrationHint(selected))
      : "";
    const dates = el("seasonal-dates");
    dates.textContent = "";
    dates.toggleAttribute("data-active", !!period && period.active);
    if (!period) return;
    const format = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
    });
    const range = format.formatRange
      ? format.formatRange(period.start, period.end)
      : format.format(period.start) + " – " + format.format(period.end);
    dates.textContent = period.active
      ? t("Puede aparecer hoy") + " · " + range
      : range;
  }

  function showTicket(ticket?: Encounter) {
    hint(ticket);
    if (ticket === printed) return;
    printed = ticket;
    const card = el("rail-ticket");
    card.hidden = !ticket;
    el("blank-ticket").hidden = !!ticket;
    el("trip-title").textContent = ticket?.title ?? "";
    el("trip-artist").textContent = ticket?.artist ?? "";
    const date = el("trip-date") as HTMLTimeElement;
    if (!ticket) {
      date.textContent = "";
      date.removeAttribute("datetime");
      return;
    }
    const info = ticketDetails(ticket);
    date.dateTime = info.iso;
    date.textContent = info.date;
    date.setAttribute(
      "aria-label",
      new Intl.DateTimeFormat(locale, {
        dateStyle: "long",
        timeZone: "UTC",
      }).format(new Date(info.iso)),
    );
    card.style.setProperty("--paper", info.paper);
    if (!textured) {
      const paper = (el("ticket-grain") as HTMLCanvasElement).getContext("2d");
      if (paper) paperGrain(paper);
      textured = true;
    }
    const stamp = (el("trip-stamp") as HTMLCanvasElement).getContext("2d");
    if (stamp) stampTicket(stamp, info);
    if (!reduced.matches)
      card.animate?.(
        [
          { opacity: 0.5, transform: "translateY(4px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 180, easing: "ease-out" },
      );
  }

  function animate(ms: number) {
    if (visible() !== "passenger" || reduced.matches || !known(selected, look))
      return;
    if (ms - last > 60) {
      drawFace(ms / 1000);
      last = ms;
    }
    animation = requestAnimationFrame(animate);
  }
  function passengerHeading() {
    return designs(selected).some(n => known(selected, n))
      ? portraitName(portraits[selected].name)
      : t("Pasajero {number}", { number: number(selected) });
  }
  function detail() {
    const variants = designs(selected);
    const count = variants.filter((n) => known(selected, n)).length;
    const ticket = known(selected, look);
    if (ticket && visible() === "passenger") {
      const key = keyOf(ticket);
      const unread = sync.unread.has(key);
      if (sync.markRead(key)) {
        readInSheet ||= unread;
        notice.reminder();
      }
    }
    const heading = passengerHeading();
    el("passenger-heading").textContent = heading;
    el("sheet-title").textContent = heading;
    el("design-name").textContent = ticket
      ? look === 0
        ? t("Original")
        : name(selected, look)
      : t("Por descubrir");
    el("design-count").textContent = t("{count} de {total} diseños", {
      count,
      total: variants.length,
    });
    variants.forEach((n, i) => {
      const button = strip.children[i] as HTMLButtonElement;
      const seen = !!known(selected, n);
      const unread = seen && sync.unread.has(slot(selected, n));
      button.toggleAttribute("data-new-ride", unread);
      button.toggleAttribute("data-seasonal", n === 5 && !seen);
      if (!seen && n === 5 && n === look)
        button.setAttribute("aria-describedby", "seasonal-hint");
      else button.removeAttribute("aria-describedby");
      button.setAttribute(
        "aria-label",
        seen
          ? (n ? name(selected, n) : t("Original")) + (unread ? ", " + t("Nuevo diseño") : "")
          : t("Diseño {number} por descubrir", { number: i + 1 }),
      );
      button.setAttribute("aria-pressed", String(n === look));
      preview(button, selected, n, seen);
    });
    drawFace = carriagePortrait(face, selected, look, ticket);
    drawFace();
    showTicket(ticket);
    window.cancelAnimationFrame(animation);
    if (ticket && !reduced.matches) animation = requestAnimationFrame(animate);
  }

  function update() {
    if (!sheet.isConnected) return;
    const page = visible();
    if (sheet.open) notice.dismiss();
    else if (readInSheet) {
      // The sheet has restored focus. Keep the other portrait reachable
      // while older tickets still have a dot on the folded caret.
      readInSheet = false;
      if (!notice.hasPendingHere()) foldTools();
    }
    notice.reminder();
    window.clearTimeout(midnight);
    if (page === "passport" || page === "passenger") {
      const now = new Date();
      const next = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
      );
      midnight = window.setTimeout(update, next.getTime() - now.getTime() + 50);
    }
    if (page !== "passenger") window.cancelAnimationFrame(animation);
    if (page === "saved") {
      const summary = el("passport-summary");
      const n = new Set([...sync.tickets.values()].map((t) => t.id)).size;
      summary.textContent = sync.unread.size ? pendingLabel(sync.unread.size)
        : n || sync.status() === "ready"
          ? t("{count} de {total} pasajeros", { count: n, total: cast.length })
          : "";
    } else if (page === "passport") passengerList();
    else if (page === "passenger") detail();
  }

  el("open-passport").onclick = () => {
    modal.show("passport");
    sync.resume();
  };
  new window.MutationObserver(update).observe(sheet, {
    attributes: true,
    attributeFilter: ["open", "data-page"],
  });
  reduced.addEventListener?.("change", update);
  document.addEventListener("visibilitychange", update);
  return {
    capture,
    ready: () => sync.status() !== "loading",
    dismiss: notice.dismiss,
    leave: notice.leave,
    resume: sync.resume,
    receive(delta: PassportDelta) {
      const unseen =
        delta.entries?.filter?.((e) => e && !sync.tickets.has(keyOf(e))) ?? [];
      sync.receive(delta);
      for (const e of unseen)
        if (sync.tickets.has(keyOf(e)) && sync.unread.has(keyOf(e))) concurrent.add(keyOf(e));
    },
    relabel() {
      printed = null;
      notice.relabel();
      update();
    },
  };
}
