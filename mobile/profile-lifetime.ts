const hour = 60 * 60 * 1000;

export const permissionCheck = 12 * hour;
export const permissionRetry = hour;
export const reconnectWindow = 4 * 24 * hour;

export function clearProfile(storage: DurableObjectStorage, next: number) {
  const { kv, sql } = storage;
  storage.transactionSync(() => {
    sql.exec("DELETE FROM library");
    sql.exec("DELETE FROM alignment");
    const tables = sql
      .exec<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'passport%'",
      )
      .toArray();
    for (const { name } of tables)
      if (/^passport(?:_\d+)?$/.test(name)) sql.exec("DELETE FROM " + name);
    const keys = Array.from(kv.list(), ([name]) => name);
    for (const key of keys)
      if (key !== "ai-budget" && key !== "client-id") kv.delete(key);
    kv.put("profile-epoch", next);
  });
}
