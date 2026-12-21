import {
  keyOf,
  validPassportEdition,
  type Encounter,
  type PassportRequest,
  type PassportDelta,
} from "./src/passport-state";

// Only a validated build-time number selects the collection. Client input
// can never choose a table. Edition zero keeps the original table name.
function collection(edition: number) {
  if (!validPassportEdition(edition))
    throw RangeError("Invalid passport edition");
  return edition ? "passport_" + edition : "passport";
}
export function createPassport(sql: SqlStorage, edition = 0) {
  const table = collection(edition);
  sql.exec(`CREATE TABLE IF NOT EXISTS ${table} (
    slot TEXT PRIMARY KEY, seen INTEGER NOT NULL, ticket TEXT NOT NULL,
    revision INTEGER NOT NULL, unread INTEGER NOT NULL DEFAULT 0
  )`);
  // The old PWA kept read receipts only in memory. Existing tickets start
  // read so that upgrading never announces the entire collection.
  const columns = sql.exec<{ name: string }>(`PRAGMA table_info(${table})`).toArray();
  if (!columns.some(({ name }) => name === "unread"))
    sql.exec(`ALTER TABLE ${table} ADD COLUMN unread INTEGER NOT NULL DEFAULT 0`);
  sql.exec(
    `CREATE INDEX IF NOT EXISTS ${table}_revision ON ${table}(revision)`,
  );
}

// A cold player only needs the outfits and local calendar, never the songs.
export function boardingHistory(sql: SqlStorage, edition = 0) {
  return sql
    .exec<{ slot: string; seen: number; zone: number }>(
      `SELECT slot, seen, json_extract(ticket, '$.zone') AS zone FROM ${collection(edition)}`,
    )
    .toArray()
    .map(({ slot, seen, zone }) => {
      const [id, look] = slot.split(":");
      return { id: id as Encounter["id"], look: Number(look), at: seen, zone };
    });
}

// A synchronous turn on the owner's existing object serializes concurrent
// devices. An older offline sighting wins. A tie keeps the first saved ticket.
export function stampPassport(
  sql: SqlStorage,
  request: PassportRequest,
  edition = 0,
) {
  if ((request.edition ?? 0) !== edition) throw Error("Stale passport");
  const table = collection(edition);
  const { version } = sql
    .exec<{
      version: number;
    }>(`SELECT COALESCE(MAX(revision), 0) AS version FROM ${table}`)
    .one();
  const changed: Encounter[] = [];
  const response = new Map<string, Encounter>();
  for (const entry of request.entries) {
    const key = keyOf(entry);
    const saved = sql
      .exec(
        `INSERT INTO ${table}(slot, seen, ticket, revision, unread) VALUES (?, ?, ?, ?, 1)
       ON CONFLICT(slot) DO UPDATE SET
         seen=excluded.seen, ticket=excluded.ticket, revision=excluded.revision
       WHERE excluded.seen < ${table}.seen
       RETURNING slot`,
        key,
        entry.at,
        JSON.stringify(entry),
        version + 1,
      )
      .toArray();
    if (saved.length) {
      changed.push(entry);
      response.set(key, entry);
    } else {
      // A retried POST may have lost the response containing the actual winner.
      const row = sql
        .exec<{
          ticket: string;
        }>(`SELECT ticket FROM ${table} WHERE slot = ?`, key)
        .one();
      response.set(key, JSON.parse(row.ticket));
    }
  }
  // Only insertion creates a reminder. Neither retries nor a better first
  // sighting from an offline device can turn a read design back into a new one.
  let readChanged = false;
  for (const key of request.read ?? []) {
    const rows = sql.exec(
      `UPDATE ${table} SET unread=0, revision=? WHERE slot=? AND unread=1 RETURNING slot`,
      version + 1,
      key,
    ).toArray();
    if (rows.length) readChanged = true;
  }
  if (version !== request.since) {
    for (const row of sql
      .exec<{
        slot: string;
        ticket: string;
      }>(`SELECT slot,ticket FROM ${table} WHERE revision > ?`, request.since > version ? 0 : request.since)
      .toArray())
      response.set(row.slot, JSON.parse(row.ticket));
  }
  const next = version + (changed.length || readChanged ? 1 : 0);
  const delta: PassportDelta = {
    version: next,
    entries: [...response.values()],
    unread: sql.exec<{ slot: string }>(`SELECT slot FROM ${table} WHERE unread=1`)
      .toArray().map(({ slot }) => slot),
  };
  if (edition) delta.edition = edition;
  return { delta, changed, readChanged };
}
