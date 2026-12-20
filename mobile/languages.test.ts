import { expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import { Window } from "happy-dom";
import {
  isLanguage,
  languages,
  preferenceKey,
  preferredLanguage,
  type Language,
} from "./src/language";
import { translations, type Message } from "./src/locales/catalog";
import { cast } from "./src/passengers/catalogue";
import { celebrationHint } from "./src/passengers/hints";

const codes = Object.keys(languages) as Language[];
const built = (name: string) =>
  Bun.file(new URL(`./dist/${name}`, import.meta.url)).text();

test("device preferences use the first supported language and respect Chinese script subtags", () => {
  for (const code of codes) {
    expect(isLanguage(code)).toBe(true);
    expect(preferredLanguage(["sv-SE", "nl", code])).toBe(code);
  }
  for (const invalid of [
    null,
    0,
    "",
    "fr-FR",
    "constructor",
    "__proto__",
    "toString",
  ])
    expect(isLanguage(invalid)).toBe(false);
  expect(preferredLanguage(["FR_ca", "es-ES"])).toBe("fr");
  expect(preferredLanguage(["pt-PT"])).toBe("pt");
  expect(preferredLanguage(["ca-ES-valencia"])).toBe("ca");
  for (const tag of ["zh-TW", "zh-HK", "zh_MO", "zh-Hant-CN"])
    expect(preferredLanguage([tag])).toBe("zh-Hant");
  for (const tag of ["zh", "zh-CN", "zh-SG", "ZH_hAnS_tw"])
    expect(preferredLanguage([tag])).toBe("zh-Hans");
  expect(preferredLanguage(["sv-SE", "nl"])).toBe("en");
  expect(preferredLanguage([])).toBe("es");
});

test("every selectable translation has exactly one registered catalogue", async () => {
  const expected = codes.filter((code) => code !== "es").sort();
  const files = await readdir(new URL("./src/locales/", import.meta.url));
  expect(files.filter((f) => f.endsWith(".json")).sort()).toEqual(
    expected.map((code) => code + ".json").sort(),
  );
  expect(Object.keys(translations).sort()).toEqual(expected);
});

// Compare the whole multiset, including any stray braces. Languages may
// put the same parameters in a different order.
const markers = (text: string) =>
  (text.match(/\{[^{}]*\}|[{}]/g) ?? []).sort().join("\n");
const keys = Object.keys(translations.en) as Message[];
const portraits = cast.flatMap((p) => [
  p.name,
  ...p.variants,
  p.festive,
  celebrationHint(p.id),
]);
for (const [code, catalogue] of Object.entries(translations)) {
  test(`${code} matches the English key order, markers and live passenger catalogue`, async () => {
    const file = await Bun.file(
      new URL(`./src/locales/${code}.json`, import.meta.url),
    ).json();
    expect(Object.keys(file)).toEqual(keys);
    expect(file).toEqual(catalogue);
    expect(portraits.filter((key) => !Object.hasOwn(catalogue, key))).toEqual(
      [],
    );
    expect(
      keys.filter(
        (key) =>
          !catalogue[key].trim() || markers(key) !== markers(catalogue[key]),
      ),
    ).toEqual([]);
  });
}

// Execute the production worker's navigation handler with an offline fetch.
// Its response must carry its own translations, with no external scripts.
async function offlinePage() {
  type Navigation = {
    request: { mode: string };
    respondWith: (page: Promise<Response>) => void;
  };
  let navigate!: (event: Navigation) => void;
  const worker = {
    addEventListener(type: string, handler: typeof navigate) {
      if (type === "fetch") navigate = handler;
    },
  };
  const script = await built("sw.js");
  new Function("self", "fetch", script)(worker, offline);
  let response!: Promise<Response>;
  navigate({
    request: { mode: "navigate" },
    respondWith(page) {
      response = page;
    },
  });
  const page = await response;
  expect(page.headers.get("content-type")).toContain("text/html");
  return page.text();
}

async function offline(): Promise<never> {
  throw new TypeError("Offline");
}

type Profile = {
  device: { languages?: string[]; language?: string };
  saved?: string;
  blocked?: boolean;
  expected: Language;
};
const profiles: Profile[] = [
  ...codes.map((expected) => ({
    device: { languages: ["nl", expected] },
    expected,
  })),
  { device: {}, expected: "es" },
  { device: { languages: ["sv-SE"] }, expected: "en" },
  { device: { language: "zh-HK" }, expected: "zh-Hant" },
  { device: { languages: ["ja"] }, saved: "it", expected: "it" },
  { device: { languages: ["fr"] }, saved: "es", expected: "es" },
  { device: { languages: ["zh-CN"] }, saved: "zh-Hant", expected: "zh-Hant" },
  { device: { languages: ["ca-ES"] }, saved: "constructor", expected: "ca" },
  {
    device: { languages: [], language: "ko-KR" },
    blocked: true,
    expected: "ko",
  },
];

function isolatedWindow() {
  return new Window({
    url: "https://yomi.example.com",
    settings: {
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      disableIframePageLoading: true,
      enableImageFileLoading: false,
      disableComputedStyleRendering: true,
    },
  });
}

test("the built pages have translations for every static label", async () => {
  const missing: string[] = [];
  const artwork = new Set([
    "Yomi",
    "音",
    "楽",
    "おん",
    "がく",
    "あ",
    "Spotify Developers",
  ]);
  for (const html of [
    await built("index.html"),
    await built("login.html"),
    await built("privacy.html"),
    await offlinePage(),
  ]) {
    const win = isolatedWindow();
    try {
      win.fetch = offline;
      const doc = win.document;
      doc.write(html);
      for (const el of doc.querySelectorAll("title, body, body *")) {
        if (el.matches("script, style")) continue;
        const check = (text: string | null) => {
          const key = text?.trim();
          if (!key || !/\p{L}/u.test(key) || artwork.has(key)) return;
          if (!Object.hasOwn(translations.en, key)) missing.push(key);
        };
        for (const attr of [
          "aria-label",
          "placeholder",
          "title",
          "alt",
          "aria-description",
          "aria-valuetext",
        ])
          check(el.getAttribute(attr));
        // These are bound as one phrase around a link and two localized
        // numbers. The callback URL is deployment data, never a UI label.
        const link = el.matches("#setup p") && el.querySelector("a");
        if (link) {
          check(el.textContent.replace(link.textContent, "{link}"));
        } else if (el.matches("#minus, #plus")) {
          check("{seconds} s");
        } else if (!(el.id === "copy" && /^https?:\/\//.test(el.textContent))) {
          for (const node of el.childNodes)
            if (node.nodeType === node.TEXT_NODE) check(node.nodeValue);
        }
      }
    } finally {
      await win.happyDOM.close();
    }
  }
  expect(missing).toEqual([]);
});

async function checkPage(html: string, profile: Profile, loginScript?: string) {
  const win = isolatedWindow();
  try {
    let requests = 0;
    win.fetch = () => {
      requests++;
      return offline();
    };
    const { document, localStorage } = win;
    const { saved, blocked } = profile;
    const device = { ...profile.device };
    if (saved) localStorage.setItem(preferenceKey, saved);
    const storage = blocked
      ? {
          getItem() {
            throw new Error("Storage unavailable");
          },
        }
      : localStorage;
    document.write(html);
    expect(document.querySelectorAll("script")).toHaveLength(1);
    const script = document.querySelector("script")!;
    if (loginScript)
      expect(script.getAttribute("src")).toStartWith("/access.js?v=");
    else expect(script.hasAttribute("src")).toBe(false);
    new Function(
      "window",
      "document",
      "navigator",
      "localStorage",
      "fetch",
      loginScript ?? script.textContent!,
    )(win, document, device, storage, win.fetch);
    function assertLanguage(expected: Language) {
      expect(document.documentElement.lang).toBe(expected);
      const check = (selector: string, source: Message) => {
        const translated =
          expected === "es" ? source : translations[expected][source];
        expect(document.querySelector(selector)?.textContent).toBe(translated);
      };
      if (loginScript) {
        check("title", "Yomi · Letras");
        check('label[for="pass"]', "Contraseña");
        check("#clave", "Contraseña incorrecta");
        check('form[action="/login"] button', "Entrar");
        check('.privacy-link span', "Política de privacidad");
        check('#sheet-title', "Tu privacidad");
        check('.privacy-sections summary span', "Qué recibe Yomi de Spotify");
        expect(document.querySelectorAll(".privacy-sections details")).toHaveLength(5);
        expect(document.querySelector("#close")?.getAttribute("aria-label"))
          .toBe(expected === "es" ? "Cerrar" : translations[expected].Cerrar);
      } else {
        check("#offline", "Sin conexión");
        check('#retry[href="/"]', "Reintentar");
      }
    }
    assertLanguage(profile.expected);
    const password = document.querySelector("input");
    if (password) password.value = "in progress";
    for (const next of ["fr", "ja", "es"] as const) {
      device.languages = [next];
      win.dispatchEvent(new win.Event("languagechange"));
      assertLanguage(isLanguage(saved) ? saved : next);
      if (password)
        expect(document.querySelector("input")?.value).toBe("in progress");
    }
    expect(requests).toBe(0);
    expect(localStorage.getItem(preferenceKey)).toBe(saved ?? null);
  } finally {
    await win.happyDOM.close();
  }
}

test("the built sign-in page follows the device or the saved language", async () => {
  const html = await built("login.html");
  const js = await built("access.js");
  for (const profile of profiles) await checkPage(html, profile, js);
});

test("the built offline page follows the same language without a network request", async () => {
  const html = await offlinePage();
  for (const profile of profiles) await checkPage(html, profile);
});
