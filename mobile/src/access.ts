import { signedOut } from "./profile";
import { deviceLanguage, languageChoice, type Language } from "./language";
import { sheetDrag } from "./sheet-drag";

// Only the sign-in, privacy and offline strings are in the public bundle.
// Bind text nodes individually so that changing language preserves icons,
// expanded sections, form values and the reader's place in the notice.
declare const ACCESS_STRINGS: Partial<Record<Language, Record<string, string>>>;
const labels: ((messages?: Record<string, string>) => void)[] = [];
for (const element of document.querySelectorAll("title, body *")) {
  if (element.matches("script, style")) continue;
  for (const node of element.childNodes) {
    if (node.nodeType !== node.TEXT_NODE) continue;
    const text = node.textContent ?? "", source = text.trim();
    if (source) labels.push(messages => {
      const value = messages && Object.hasOwn(messages, source) ? messages[source] : source;
      node.textContent = text.replace(source, () => value);
    });
  }
  const aria = element.getAttribute("aria-label");
  if (aria) labels.push(messages => element.setAttribute("aria-label", messages?.[aria] ?? aria));
}
function applyLanguage() {
  const language = languageChoice() || deviceLanguage();
  document.documentElement.lang = language;
  for (const update of labels) update(ACCESS_STRINGS[language]);
}
if (document.getElementById("pass")) signedOut();
applyLanguage();
window.addEventListener("languagechange", applyLanguage);

const opener = document.querySelector<HTMLAnchorElement>(".privacy-link");
const sheet = document.querySelector<HTMLDialogElement>("#sheet");
if (opener && sheet && typeof sheet.showModal === "function") {
  const close = () => sheet.close();
  opener.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    sheet.showModal();
    document.body.classList.add("modal");
    document.getElementById("sheet-title")!.focus({ preventScroll: true });
    document.getElementById("panels")!.scrollTop = 0;
  };
  document.getElementById("close")!.onclick = close;
  sheetDrag(sheet, document.getElementById("handle")!, close);
  sheet.onclose = () => {
    document.body.classList.remove("modal");
    opener.focus({ preventScroll: true });
  };
  sheet.onclick = event => {
    if (event.target !== sheet) return;
    const rect = sheet.getBoundingClientRect();
    if (event.clientY < rect.top || event.clientY > rect.bottom ||
        event.clientX < rect.left || event.clientX > rect.right) close();
  };
}
