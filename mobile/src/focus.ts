export function trackInput(document: Document) {
  const root = document.documentElement;
  document.addEventListener(
    "pointerdown",
    () => {
      root.setAttribute("data-pointer", "");
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (event) => {
      const field = event.target as HTMLElement | null;
      if (
        field?.matches?.('input:not([type="checkbox"]),textarea') &&
        event.key !== "Tab" &&
        event.key !== "Escape"
      )
        return;
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        ["Shift", "Control", "Meta", "Alt"].includes(event.key)
      )
        return;
      root.removeAttribute("data-pointer");
    },
    true,
  );
}

export function lyricFocus(
  lines: HTMLElement,
  scroller: HTMLElement,
  pauseFollow: () => void,
) {
  let tabStop: HTMLElement | null = null;
  function select(row: HTMLElement | null) {
    if (tabStop === row) return;
    if (tabStop) tabStop.tabIndex = -1;
    tabStop = row;
    if (row) row.tabIndex = 0;
    scroller.tabIndex = row ? -1 : 0;
  }
  function sync() {
    if (lines.inert) return select(null);
    select(
      lines.querySelector<HTMLElement>('.active[role="button"]') ??
        lines.querySelector<HTMLElement>('[role="button"]'),
    );
  }
  lines.addEventListener("keydown", (event) => {
    const row = event.target as HTMLElement;
    if (
      !row.matches('p[role="button"]') ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const down = event.key === "ArrowDown";
    if (!down && event.key !== "ArrowUp") return;
    event.preventDefault();
    const direction = down ? "nextElementSibling" : "previousElementSibling";
    let next = row[direction];
    while (next && !next.matches('[role="button"]')) next = next[direction];
    if (!next) return;
    pauseFollow();
    select(next as HTMLElement);
    tabStop?.focus({ preventScroll: true });
    tabStop?.scrollIntoView?.({ block: "nearest" });
  });
  lines.addEventListener("focusout", (event) => {
    if (!lines.contains(event.relatedTarget as Node | null)) sync();
  });
  return {
    clear: () => select(null),
    sync: () => {
      if (
        lines.inert ||
        !lines.contains(lines.ownerDocument.activeElement) ||
        lines.ownerDocument.documentElement.hasAttribute("data-pointer")
      )
        sync();
    },
  };
}
