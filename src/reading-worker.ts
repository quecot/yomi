import { createConverter } from "./readings";
import { loadTokenizer } from "./dictionary";
const convert = createConverter(loadTokenizer);
self.onmessage = async ({ data: { id, lines } }) => {
  try {
    const result = [];
    for (const line of lines) result.push(await convert(line));
    self.postMessage({ id, result });
  } catch {
    self.postMessage({ id, error: true });
  }
};
