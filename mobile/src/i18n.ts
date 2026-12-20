import {
  deviceLanguage,
  isLanguage,
  languageChoice,
  languages,
  preferenceKey,
  type Language,
} from "./language";
import { translations, type Message } from "./locales/catalog";

type Params = Record<string, string | number>;
export let locale: Language = "es";
export function t(key: Message, params?: Params) {
  const text = locale === "es" ? key : (translations[locale][key] ?? key);
  return params
    ? text.replace(/\{(\w+)\}/g, (match, name) =>
        Object.hasOwn(params, name) ? String(params[name]) : match,
      )
    : text;
}

// These three values are also persisted protocol identifiers. Never change
// saved data, track titles or provider names in order to translate the UI.
export function sourceLabel(source: string) {
  if (
    source === "Personal" ||
    source === "Estimada" ||
    source === "Texto libre"
  )
    return t(source);
  return source;
}

export function portraitName(name: string) {
  return t(name as Message);
}

export function seconds(ms: number) {
  const n = (ms / 1000).toLocaleString(locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return t("{seconds} s", { seconds: (ms > 0 ? "+" : "") + n });
}

// Bind only strings from the untouched, static shell, before playback,
// search results, lyrics, names or user edits are inserted. Keep the text
// nodes themselves so changing language leaves SVGs and handlers intact.
export function localize(changed: () => void) {
  const bindings: (() => void)[] = [];
  const message = (key: string): key is Message =>
    Object.hasOwn(translations.en, key);
  for (const element of document.querySelectorAll("title, body *")) {
    for (const attr of ["aria-label", "placeholder", "title"]) {
      const key = element.getAttribute(attr);
      if (key && message(key))
        bindings.push(() => element.setAttribute(attr, t(key)));
    }
    for (const node of element.childNodes) {
      if (node.nodeType !== node.TEXT_NODE) continue;
      const value = node.nodeValue ?? "";
      const key = value.trim();
      if (key && message(key))
        bindings.push(() => {
          node.nodeValue = value.replace(key, () => t(key));
        });
    }
  }
  const picker = document.getElementById("language") as HTMLSelectElement;
  const auto = document.createElement("option");
  auto.value = "";
  picker.append(auto);
  for (const [code, label] of Object.entries(languages)) {
    const option = document.createElement("option");
    option.lang = option.value = code;
    option.textContent = label;
    picker.append(option);
  }
  const link = document.querySelector<HTMLAnchorElement>("#setup p a")!;
  function automaticLabel(device: Language) {
    auto.textContent = t("Automático ({language})", {
      language: languages[device],
    });
  }
  function apply(choice: Language | "", notify = true) {
    const device = deviceLanguage();
    locale = choice || device;
    picker.value = choice;
    document.documentElement.lang = locale;
    for (const update of bindings) update();
    automaticLabel(device);
    const [before, after] = t(
      "Añade esta dirección en {link} como Redirect URI.",
    ).split("{link}");
    link.parentElement!.replaceChildren(before, link, after);
    document.getElementById("minus")!.textContent = seconds(-100);
    document.getElementById("plus")!.textContent = seconds(100);
    if (notify) changed();
  }
  picker.onchange = () => {
    const choice = isLanguage(picker.value) ? picker.value : "";
    try {
      if (choice) localStorage.setItem(preferenceKey, choice);
      else localStorage.removeItem(preferenceKey);
    } catch {
      /* The selection still works in this tab. */
    }
    apply(choice);
  };
  window.addEventListener("languagechange", () => {
    if (picker.value) automaticLabel(deviceLanguage());
    else apply("");
  });
  apply(languageChoice(), false);
}
