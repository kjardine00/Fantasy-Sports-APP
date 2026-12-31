import { getDatabase, persistDatabase } from "./store";
import type { LocalDatabase, SeedTableName } from "./schema";
import { newId, nowIso } from "./ids";

type Row = Record<string, unknown>;

export function tableRows<T>(table: SeedTableName): T[] {
  return getDatabase()[table] as T[];
}

export function findRows<T extends Row>(
  table: SeedTableName,
  predicate: (row: T) => boolean
): T[] {
  return (tableRows<T>(table) ?? []).filter(predicate);
}

export function findRow<T extends Row>(
  table: SeedTableName,
  predicate: (row: T) => boolean
): T | null {
  return findRows<T>(table, predicate)[0] ?? null;
}

export function insertRow<T extends Row>(
  table: SeedTableName,
  row: T,
  defaults?: Partial<T>
): T {
  const next = {
    ...defaults,
    ...row,
    id: (row.id as string | undefined) ?? newId(),
    created_at:
      (row.created_at as string | undefined) ??
      (defaults?.created_at as string | undefined) ??
      nowIso(),
  } as T;
  (getDatabase()[table] as unknown as T[]).push(next);
  persistDatabase();
  return next;
}

export function updateRows<T extends Row>(
  table: SeedTableName,
  predicate: (row: T) => boolean,
  updates: Partial<T>
): T[] {
  const rows = tableRows<T>(table);
  const updated: T[] = [];
  for (let i = 0; i < rows.length; i++) {
    if (!predicate(rows[i])) continue;
    rows[i] = { ...rows[i], ...updates };
    updated.push(rows[i]);
  }
  if (updated.length > 0) persistDatabase();
  return updated;
}

export function deleteRows<T extends Row>(
  table: SeedTableName,
  predicate: (row: T) => boolean
): number {
  const rows = tableRows<T>(table);
  const kept = rows.filter((row) => !predicate(row));
  const deleted = rows.length - kept.length;
  if (deleted > 0) {
    (getDatabase() as Record<string, unknown>)[table] = kept;
    persistDatabase();
  }
  return deleted;
}

export function upsertRow<T extends Row>(
  table: SeedTableName,
  row: T,
  match: (existing: T) => boolean
): T {
  const existing = findRow<T>(table, match);
  if (existing) {
    const [updated] = updateRows<T>(table, match, row);
    return updated;
  }
  return insertRow(table, row);
}

export function mutateDatabase(mutator: (db: LocalDatabase) => void): void {
  mutator(getDatabase());
  persistDatabase();
}
