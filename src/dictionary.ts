import DynamicDictionaries from "kuromoji/src/dict/DynamicDictionaries";
import Tokenizer from "kuromoji/src/Tokenizer";
import { gunzipSync } from "fflate";
import files from "embedded:dictionary";

const pause = () => new Promise<void>(resolve => setTimeout(resolve, 0));

/** Embedded compressed IPADIC files: no fetch, filesystem, or CDN at runtime. */
export async function loadTokenizer(): Promise<Tokenizer> {
  const buffers: Record<string, ArrayBuffer> = {};
  for (const [name, encoded] of Object.entries(files)) {
    await pause();
    const binary = atob(encoded);
    const compressed = Uint8Array.from(binary, char => char.charCodeAt(0));
    const bytes = gunzipSync(compressed);
    buffers[name] = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  }
  const u8 = (name: string) => new Uint8Array(buffers[name]!);
  const dict = new DynamicDictionaries();
  dict.loadTrie(new Int32Array(buffers.base!), new Int32Array(buffers.check!));
  await pause();
  dict.loadTokenInfoDictionaries(u8("tid"), u8("tid_pos"), u8("tid_map"));
  await pause();
  dict.loadConnectionCosts(new Int16Array(buffers.cc!));
  dict.loadUnknownDictionaries(u8("unk"), u8("unk_pos"), u8("unk_map"), u8("unk_char"), new Uint32Array(buffers.unk_compat!), u8("unk_invoke"));
  return new Tokenizer(dict);
}
