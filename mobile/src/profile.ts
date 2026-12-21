// The server selects the profile from the signed session. This marker only
// isolates local state and lets the server reject a different tab's edits.
export const guest = typeof document !== "undefined" &&
  document.documentElement?.dataset?.profile === "guest";

const epoch = Number(typeof document !== "undefined" && document.documentElement?.dataset?.epoch || 0);
const scope = guest ? "yomi:guest:" : "";
const version = (n: number) => "yomi:history:" + n + ":";
const personal = /^(?:reading-sync:|readings:|offset:|version:|lyric-prefs:|yomi:passport:|yomi:carriage:|furigana$|katakana$|word-effects$|word-effect-mode$)/;

// Epoch zero keeps every existing device's storage keys. A pending upload
// from an old tab can never be read by a freshly cleared profile.
export const profileKey = (key: string) =>
  scope + (epoch && personal.test(key) ? version(epoch) : "") + key;
export function profilePath(path: string) {
  const params = [guest && "view=guest", epoch && "epoch=" + epoch].filter(Boolean);
  return params.length ? path + (path.includes("?") ? "&" : "?") + params.join("&") : path;
}

const marker = "yomi:active-profile";
const lastEpoch = scope + "yomi:last-epoch";

function clearOldCopies(current: number) {
  if (!current) return;
  for (const name of ["localStorage", "sessionStorage"] as const) {
    try {
      const store = window[name];
      for (let i = store.length - 1; i >= 0; i--) {
        const key = store.key(i);
        if (!key?.startsWith(scope)) continue;
        const suffix = key.slice(scope.length);
        const prior = /^yomi:history:(\d+):/.exec(suffix);
        if (personal.test(suffix) || (prior && +prior[1] < current)) store.removeItem(key);
      }
    } catch { /* Storage may be unavailable. Versioned keys remain isolated. */ }
  }
  try { localStorage.setItem(lastEpoch, String(current)); } catch {}
}

let leaving = false;
export function profileCleared(next: number) {
  if (leaving || !Number.isSafeInteger(next) || next <= epoch) return;
  leaving = true;
  clearOldCopies(next);
  document.documentElement.hidden = true;
  location.replace("/?cleared=1");
}

export function signedOut() {
  try { localStorage.removeItem(marker); } catch {}
}

export function bindProfile() {
  if (epoch) clearOldCopies(epoch);
  if (guest || epoch) {
    for (const form of document.querySelectorAll<HTMLFormElement>(
      'form[action^="/api/"], form[action="/logout"]',
    )) form.action = profilePath(form.getAttribute("action")!);
  }
  // Signing out or switching profiles in another tab must also dismiss an
  // old player. Check pages restored by the iOS back/forward cache as well.
  const view = (guest ? "guest" : "owner") + (epoch ? ":" + epoch : "");
  try { localStorage.setItem(marker, view); } catch { return; }
  function check() {
    const latest = Number(localStorage.getItem(lastEpoch));
    if (latest > epoch) return profileCleared(latest);
    if (localStorage.getItem(marker) === view) return;
    document.documentElement.hidden = true;
    location.replace("/");
  }
  window.addEventListener("storage", event => {
    if (event.key === marker || event.key === lastEpoch || !event.key) check();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) check();
  });
}
