import { t } from "./i18n";
import type { Message } from "./locales/catalog";
export function sheets(sheet: HTMLDialogElement) {
  const el = (id: string) => document.getElementById(id)!;
  const panels = el("panels"),
    title = el("sheet-title"),
    handle = el("handle");
  let current = "",
    origin: HTMLElement | null = null,
    revision = 0;
  const stack: { id: string; scroll: number; focus: HTMLElement | null }[] = [];
  let dirty: () => boolean = () => false,
    pending = false;
  // Keep only the current wording of each dynamic field. Detached result
  // rows can be collected, and cached or stacked panels stay translated.
  const bindings = new WeakMap<Element, () => void>();
  function bind(node: Element, update?: () => void) {
    if (update) {
      bindings.set(node, update);
      update();
    } else bindings.delete(node);
  }
  function label(
    target: string | Element,
    message?: Message,
    params?: Parameters<typeof t>[1],
  ) {
    const node = typeof target === "string" ? el(target) : target;
    if (!message) {
      bindings.delete(node);
      node.textContent = "";
      return;
    }
    bind(node, () => {
      node.textContent = t(message, params);
    });
  }
  function relabel() {
    const scroll = panels.scrollTop;
    for (const node of sheet.querySelectorAll("*")) bindings.get(node)?.();
    if (sheet.open && current) {
      title.textContent = el(current).querySelector("h2")?.textContent || "";
      panels.scrollTop = scroll;
    }
  }
  function viewport() {
    const v = window.visualViewport;
    sheet.style.setProperty(
      "--available",
      (v?.height ?? window.innerHeight) + "px",
    );
    sheet.style.setProperty(
      "--keyboard",
      Math.max(
        0,
        window.innerHeight -
          (v?.height ?? window.innerHeight) -
          (v?.offsetTop ?? 0),
      ) + "px",
    );
    const active = document.activeElement;
    if (active && panels.contains(active) && active.matches("input,textarea"))
      active.scrollIntoView?.({ block: "nearest" });
  }
  window.visualViewport?.addEventListener("resize", viewport);
  window.visualViewport?.addEventListener("scroll", viewport);
  const focus = () => document.activeElement as HTMLElement | null;
  function display(id: string, previous?: (typeof stack)[number]) {
    revision++;
    current = id;
    for (const section of Array.from(panels.children))
      (section as HTMLElement).hidden = section.id !== id;
    const page = el(id);
    title.textContent = page.querySelector("h2")?.textContent || "";
    el("up").hidden = !stack.length || id === "confirm";
    sheet.dataset.page = id;
    if (!sheet.open) {
      origin = focus();
      viewport();
      sheet.showModal();
      document.body.classList.add("modal");
    }
    const target = previous?.focus;
    if (
      target?.isConnected &&
      page.contains(target) &&
      !target.matches("input,textarea")
    )
      target.focus({ preventScroll: true });
    else title.focus({ preventScroll: true });
    panels.scrollTop = previous?.scroll ?? 0;
    if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
      page.animate?.(
        [
          {
            opacity: 0.4,
            transform: "translateX(" + (previous ? -12 : 12) + "px)",
          },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 160, easing: "ease-out" },
      );
  }
  function show(id: string) {
    if (sheet.open && current && current !== id)
      stack.push({ id: current, scroll: panels.scrollTop, focus: focus() });
    if (!sheet.open) stack.length = 0;
    display(id);
  }
  function finish() {
    revision++;
    stack.length = 0;
    current = "";
    dirty = () => false;
    sheet.close();
    document.body.classList.remove("modal");
    if (origin?.isConnected) origin.focus({ preventScroll: true });
  }
  function back() {
    const prev = stack.pop();
    if (prev) display(prev.id, prev);
    else finish();
  }
  function confirm(
    question: Message,
    subject: string,
    action: Message,
    run: () => void,
  ) {
    label("question", question);
    el("subject").textContent = subject;
    label("accept", action);
    el("accept").onclick = () => {
      back();
      run();
    };
    el("cancel").onclick = back;
    show("confirm");
  }
  function dismiss(closeAll: boolean) {
    if (pending) return;
    if (current === "confirm") {
      back();
      return;
    }
    const leave = () => (closeAll ? finish() : back());
    if ((current === "entry" || current === "studio") && dirty()) {
      const marks = current === "studio";
      confirm(
        marks ? "¿Descartar las marcas?" : "¿Descartar los cambios?",
        "",
        "Descartar",
        () => {
          if (marks) back();
          else leave();
        },
      );
    } else if (current === "studio") back();
    else leave();
  }
  el("up").onclick = () => dismiss(false);
  el("close").onclick = () => dismiss(true);
  sheet.oncancel = (e) => {
    e.preventDefault();
    dismiss(false);
  };
  sheet.onclick = (e) => {
    if (e.target !== sheet) return;
    const b = sheet.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      dismiss(true);
  };
  let y: number | undefined,
    dy = 0;
  handle.onpointerdown = (e) => {
    if ((e.target as Element).closest("button") || pending) return;
    y = e.clientY;
    dy = 0;
    handle.setPointerCapture?.(e.pointerId);
  };
  handle.onpointermove = (e) => {
    if (y === undefined) return;
    dy = Math.max(0, e.clientY - y);
    sheet.style.transform = "translateY(" + dy + "px)";
  };
  handle.onpointerup = handle.onpointercancel = (e) => {
    if (y === undefined) return;
    sheet.style.transform = "";
    y = undefined;
    if (e.type === "pointerup" && dy > 85) dismiss(true);
  };
  return {
    bind,
    label,
    relabel,
    show,
    finish,
    back,
    confirm,
    guard: (check: () => boolean) => (dirty = check),
    busy: (value: boolean) => (pending = value),
    active: () => current,
    version: () => revision,
  };
}
