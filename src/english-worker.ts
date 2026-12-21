import { englishKatakana } from "./english";
import { katakanaSegments } from "./katakana";

self.onmessage = ({ data: { id, lines } }) => {
  try {
    const result = lines.map((text: string) =>
      katakanaSegments(text, "en", englishKatakana),
    );
    self.postMessage({ id, result });
  } catch {
    self.postMessage({ id, error: true });
  }
};
