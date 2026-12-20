import type { Language } from "../language";
import ca from "./ca.json";
import de from "./de.json";
import en from "./en.json";
import fr from "./fr.json";
import it from "./it.json";
import ja from "./ja.json";
import ko from "./ko.json";
import pt from "./pt.json";
import simplified from "./zh-Hans.json";
import traditional from "./zh-Hant.json";

// Spanish is the source language of the existing markup. The keys are also
// a compile-time contract for each complete translation (including costumes).
export type Message = keyof typeof en;
export const translations: Record<Exclude<Language, "es">, Record<Message, string>> = {
  ca, de, en, fr, it, ja, ko, pt, "zh-Hans": simplified, "zh-Hant": traditional,
};
