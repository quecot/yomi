// The server selects the profile from the signed session. This marker only
// isolates local state and lets the server reject a different tab's edits.
export const guest = typeof document !== "undefined" &&
  document.documentElement?.dataset?.profile === "guest";

export const profileKey = (key: string) => guest ? "yomi:guest:" + key : key;
export const profilePath = (path: string) =>
  guest ? path + (path.includes("?") ? "&" : "?") + "view=guest" : path;

const marker = "yomi:active-profile";

export function signedOut() {
  try { localStorage.removeItem(marker); } catch {}
}

export function bindProfile() {
  if (guest) {
    for (const form of document.querySelectorAll<HTMLFormElement>(
      'form[action^="/api/"], form[action="/logout"]',
    )) form.action = profilePath(form.getAttribute("action")!);
  }
  // Signing out or switching profiles in another tab must also dismiss an
  // old player. Check pages restored by the iOS back/forward cache as well.
  const view = guest ? "guest" : "owner";
  try { localStorage.setItem(marker, view); } catch { return; }
  function check() {
    if (localStorage.getItem(marker) === view) return;
    document.documentElement.hidden = true;
    location.replace("/");
  }
  window.addEventListener("storage", event => {
    if (event.key === marker || !event.key) check();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) check();
  });
}
