type InstallEvent = Event & { prompt(): Promise<unknown> };
type AppleNavigator = Navigator & { standalone?: boolean };
const key = "yomi:install";
const noop = () => {};

// Safari has no beforeinstallprompt. iPadOS can present a Mac user agent.
function appleGuide(nav: AppleNavigator) {
  const ua = nav.userAgent || "";
  const mac = nav.platform === "MacIntel" || /Macintosh/.test(ua);
  const ipad = mac && nav.maxTouchPoints > 1;
  if (ipad || /iPhone|iPad|iPod/.test(ua) || (!mac && nav.standalone === false)) {
    if (/FBAN|FBAV|Instagram|Line\/|MicroMessenger/i.test(ua)) return;
    if (nav.standalone === false || /Safari\//.test(ua)) return "home";
    return;
  }
  const safari = Number(ua.match(/Version\/(\d+).*Safari\//)?.[1]);
  const os = Number(ua.match(/Mac OS X (\d+)/)?.[1]);
  // Add to Dock needs Sonoma. Modern Safari also reports a frozen 10_15_7.
  if (mac && safari >= 17 && (os >= 14 || safari >= 26))
    return "dock";
}

// Start listening before the first Spotify request. The returned callback
// unlocks the invitation only after a successful, connected response.
export function watchInstall(
  host: Window & typeof globalThis = window,
) {
  const doc = host.document;
  const card = doc.getElementById("install");
  if (!card || host.self !== host.top) return noop;
  let capture: ((event: InstallEvent) => void) | undefined;
  host.addEventListener("beforeinstallprompt", (event) => {
    const offer = event as InstallEvent;
    if (typeof offer.prompt !== "function") return;
    // Suppress repeat promotions after dismissal. The browser menu still works.
    event.preventDefault();
    capture?.(offer);
  });

  const stores: Storage[] = [];
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      stores.push(host[name]);
    } catch { /* The getter itself can throw in private browsing. */ }
  }
  const seen = () => stores.some((store) => {
    try { return !!store.getItem(key); } catch { return false; }
  });
  function remember() {
    for (const store of stores) {
      try {
        store.setItem(key, "1");
        return true;
      } catch { /* Fall back to session storage on quota or privacy errors. */ }
    }
    // Without either store we cannot guarantee a one-time invitation.
    return false;
  }
  if (seen()) return noop;
  const modes = ["standalone", "minimal-ui", "fullscreen", "window-controls-overlay", "tabbed"]
    .map((mode) => host.matchMedia(`(display-mode: ${mode})`));
  const installed = () =>
    (host.navigator as AppleNavigator).standalone === true ||
    modes.some((query) => query.matches);
  if (installed()) {
    remember();
    return noop;
  }
  const guide = appleGuide(host.navigator);
  const short = host.matchMedia("(max-height: 380px)");
  const observer = new host.MutationObserver(check);
  const events = new host.AbortController();
  const options = { signal: events.signal };
  let offer: InstallEvent | undefined;
  let previousFocus: HTMLElement | undefined;
  let ready = false, watching = false, timer = 0;
  function stop() {
    host.clearTimeout(timer);
    observer.disconnect();
    events.abort();
    capture = undefined;
    offer = undefined;
    const restoreFocus = card!.contains(doc.activeElement);
    card!.hidden = true;
    if (restoreFocus && previousFocus?.isConnected && !doc.querySelector("dialog[open]"))
      previousFocus.focus({ preventScroll: true });
    previousFocus = undefined;
  }
  function blocked() {
    const focus = doc.activeElement;
    const viewport = host.visualViewport;
    return !ready || doc.hidden || short.matches ||
      (viewport && viewport.scale === 1 && viewport.height < host.innerHeight * 0.72) ||
      focus?.matches("input:not([type=range],[type=checkbox],[type=radio]), textarea, select, [contenteditable]:not([contenteditable=false])") ||
      doc.querySelector("dialog[open], #updates:not([hidden]), #notice:not([hidden]), #welcome:not([hidden]) :is(#initial,#start):not([hidden])");
  }
  function check() {
    if (events.signal.aborted) return;
    if (installed()) {
      remember();
      stop();
      return;
    }
    if (blocked()) {
      host.clearTimeout(timer);
      timer = 0;
      if (!card!.hidden) stop();
    } else if (card!.hidden && !timer) {
      timer = host.setTimeout(() => {
        timer = 0;
        if (blocked()) return;
        if (installed() || seen() || !remember()) return stop();
        doc.getElementById("install-action")!.hidden = !offer;
        doc.getElementById("install-guide")!.hidden = !!offer;
        doc.getElementById("install-home")!.hidden = guide !== "home";
        doc.getElementById("install-dock")!.hidden = guide !== "dock";
        card!.hidden = false;
      }, 1800);
    }
  }
  function watch() {
    if (watching || !ready || (!guide && !offer) || events.signal.aborted) return;
    watching = true;
    observer.observe(doc.body, {
      subtree: true, attributes: true, attributeFilter: ["open", "hidden"],
    });
    for (const event of ["focusin", "focusout", "visibilitychange"])
      doc.addEventListener(event, check, options);
    host.visualViewport?.addEventListener("resize", check, options);
    for (const media of [...modes, short])
      media.addEventListener("change", check, options);
    card!.addEventListener("focusin", (event) => {
      const target = event.relatedTarget;
      if (target instanceof host.HTMLElement && !card!.contains(target))
        previousFocus = target;
    }, options);
    doc.getElementById("install-close")!.addEventListener("click", stop, options);
    doc.getElementById("install-action")!.addEventListener("click", async () => {
      const pending = offer;
      stop();
      // Keep the browser's user activation. Never call prompt on page load.
      try { await pending?.prompt(); } catch { /* The event may have expired. */ }
    }, options);
    doc.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !card!.hidden) stop();
    }, options);
    check();
  }
  host.addEventListener("appinstalled", () => { remember(); stop(); }, options);
  host.addEventListener("storage", (event) => {
    if (event.key === key && event.newValue) stop();
  }, options);
  capture = (event) => { offer = event; watch(); };
  return (connected: boolean) => {
    if (connected === ready) return;
    ready = connected;
    if (watching) check();
    else watch();
  };
}
