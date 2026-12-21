export async function withGlobals<T>(
  values: Record<string, unknown>,
  run: () => T | Promise<T>,
): Promise<T> {
  const keys = Object.keys(values);
  const prior = keys.map((key) =>
    Object.getOwnPropertyDescriptor(globalThis, key),
  );
  try {
    for (const key of keys) {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        writable: true,
        value: values[key],
      });
    }
    return await run();
  } finally {
    keys.forEach((key, index) => {
      const descriptor = prior[index];
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    });
  }
}

export function saveGlobals(keys: readonly string[]): () => void {
  const prior = keys.map((key) =>
    Object.getOwnPropertyDescriptor(globalThis, key),
  );
  return () => {
    keys.forEach((key, index) => {
      const descriptor = prior[index];
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    });
  };
}

export interface MemoryStorage extends Storage {
  writes: number;
  reads: number;
}

export function memoryStorage(
  initial: Record<string, string> = {},
): MemoryStorage {
  const values = new Map<string, string>(Object.entries(initial));
  return {
    writes: 0,
    reads: 0,
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem(key: string) {
      this.reads++;
      return values.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      this.writes++;
      values.set(key, value);
    },
    removeItem(key: string) {
      values.delete(key);
    },
    clear() {
      values.clear();
    },
  };
}

export async function waitUntil(
  condition: () => boolean,
  timeoutMs = 1000,
): Promise<void> {
  for (let i = 0; i < 8; i++) {
    if (condition()) return;
    await Promise.resolve();
  }
  const deadline = Date.now() + timeoutMs;
  while (!condition()) {
    if (Date.now() >= deadline) {
      throw new Error(`waitUntil timed out after ${timeoutMs}ms`);
    }
    await Bun.sleep(1);
  }
}
