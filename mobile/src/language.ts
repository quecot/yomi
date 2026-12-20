import { profileKey } from "./profile";
export const languages = {
  ca: "Català",
  de: "Deutsch",
  en: "English",
  es: "Español",
  fr: "Français",
  it: "Italiano",
  ja: "日本語",
  ko: "한국어",
  pt: "Português (Brasil)",
  "zh-Hans": "简体中文",
  "zh-Hant": "繁體中文",
} as const;
export type Language = keyof typeof languages;
export const preferenceKey = profileKey("yomi:language");

export function isLanguage(value: unknown): value is Language {
  return typeof value === "string" && Object.hasOwn(languages, value);
}

// An explicit Chinese script takes precedence over the region. Follow the
// device's preference order (including its second and third languages).
export function preferredLanguage(tags: readonly string[]): Language {
  for (const raw of tags) {
    const [code, ...parts] = raw.replaceAll("_", "-").toLowerCase().split("-");
    if (code === "zh") {
      if (parts.includes("hans")) return "zh-Hans";
      if (
        parts.includes("hant") ||
        parts.some((x) => ["tw", "hk", "mo"].includes(x))
      )
        return "zh-Hant";
      return "zh-Hans";
    }
    if (isLanguage(code)) return code;
  }
  return tags.length ? "en" : "es";
}

export function deviceLanguage() {
  return preferredLanguage(
    navigator.languages?.length
      ? navigator.languages
      : navigator.language
        ? [navigator.language]
        : [],
  );
}

export function languageChoice(): Language | "" {
  try {
    const choice = localStorage.getItem(preferenceKey);
    if (isLanguage(choice)) return choice;
  } catch {
    /* Private mode still follows the device. */
  }
  return "";
}
