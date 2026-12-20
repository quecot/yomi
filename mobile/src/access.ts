import { signedOut } from "./profile";
import { deviceLanguage, languageChoice, type Language } from "./language";

// The public sign-in and offline pages need only these few messages.
// No player, credentials, session state or full catalogue in this bundle.
declare const ACCESS_STRINGS: Partial<Record<Language, Record<string, string>>>;
// Save the source keys before the first translation, including for a
// switch back to Spanish while the sign-in form or offline page is open.
const labels = Array.from(
  document.querySelectorAll("title, label, #clave, button, #offline, #retry"),
  (node) => ({ node, source: node.textContent?.trim() ?? "" }),
);
function applyLanguage() {
  const language = languageChoice() || deviceLanguage();
  document.documentElement.lang = language;
  const messages = ACCESS_STRINGS[language];
  for (const { node, source } of labels) {
    const value =
      messages && Object.hasOwn(messages, source) ? messages[source] : source;
    if (node.textContent !== value) node.textContent = value;
  }
}
if (document.getElementById("pass")) signedOut();
applyLanguage();
window.addEventListener("languagechange", applyLanguage);
