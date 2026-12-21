export function watchUpdates(sheet: HTMLDialogElement) {
  const src = document.querySelector<HTMLScriptElement>(
    'script[src^="/app.js"]',
  )?.src;
  if (!src) return;
  const current = new URL(src).searchParams.get("v");
  const banner = document.getElementById("updates")!;
  let next = "",
    busy = false,
    postponed = false;
  function announce() {
    banner.hidden = !next || sheet.open || postponed;
  }
  const observe = new MutationObserver(announce);
  observe.observe(sheet, { attributes: true, attributeFilter: ["open"] });
  document.getElementById("later")!.onclick = () => {
    postponed = true;
    announce();
  };
  document.getElementById("reload")!.onclick = () => {
    if (!sheet.open) location.reload();
  };
  async function check() {
    if (busy) return;
    busy = true;
    try {
      const r = await fetch("/version.json", {
        cache: "no-store",
        signal: AbortSignal.timeout(6500),
      });
      if (!r.ok) return;
      const { version } = await r.json();
      if (
        !/^[a-f0-9]{16}$/.test(version) ||
        version === current ||
        version === next
      )
        return;
      const assets = await Promise.all(
        ["app.js", "style.css"].map((file) =>
          fetch("/" + file + "?v=" + version),
        ),
      );
      if (assets.some((a) => !a.ok)) return;
      await Promise.all(assets.map((a) => a.arrayBuffer()));
      next = version;
      postponed = false;
      announce();
      if (navigator.serviceWorker)
        void navigator.serviceWorker
          .getRegistration()
          .then((r) => r?.update())
          .catch(() => {});
    } catch {
    } finally {
      busy = false;
    }
  }
  const resume = () => {
    if (!document.hidden) {
      postponed = false;
      announce();
      void check();
    }
  };
  window.addEventListener("pageshow", resume);
  window.addEventListener("online", resume);
  document.addEventListener("visibilitychange", resume);
  window.setInterval(check, 90000);
  void check();
}
