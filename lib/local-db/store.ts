import { LOCAL_DB_STORAGE_KEY } from "./ids";
import { emitLocalDbChange } from "./events";
import { loadSeedDatabase } from "./seed";
import type { LocalDatabase, SeedTableName } from "./schema";
import { cloneDatabase, normalizeDatabase } from "./schema";
import { ensureJoinableLeagueDrafts } from "./joinable-drafts";

let memoryDb: LocalDatabase | null = null;

function canUseLocalStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readStoredDatabase(): LocalDatabase | null {
  if (!canUseLocalStorage()) return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_DB_STORAGE_KEY);
    if (!raw) return null;
    return normalizeDatabase(JSON.parse(raw) as LocalDatabase);
  } catch {
    return null;
  }
}

function writeStoredDatabase(db: LocalDatabase): void {
  if (!canUseLocalStorage()) return;
  window.localStorage.setItem(LOCAL_DB_STORAGE_KEY, JSON.stringify(db));
}

export function getDatabase(): LocalDatabase {
  if (memoryDb) return memoryDb;

  const stored = readStoredDatabase();
  if (stored) {
    memoryDb = stored;
    if (ensureJoinableLeagueDrafts(memoryDb, { refreshSchedule: false })) {
      writeStoredDatabase(memoryDb);
    }
    return memoryDb;
  }

  memoryDb = loadSeedDatabase();
  if (canUseLocalStorage()) {
    writeStoredDatabase(memoryDb);
  }
  return memoryDb;
}

export function persistDatabase(): void {
  const db = getDatabase();
  writeStoredDatabase(db);
  emitLocalDbChange();
}

export function replaceDatabase(next: LocalDatabase): void {
  memoryDb = cloneDatabase(next);
  persistDatabase();
}

export function resetDemoDatabase(): LocalDatabase {
  memoryDb = loadSeedDatabase();
  persistDatabase();
  return memoryDb;
}

export function getTable<T>(table: SeedTableName): T[] {
  return getDatabase()[table] as T[];
}

export function setTable<T>(table: SeedTableName, rows: T[]): void {
  (getDatabase()[table] as T[]) = rows;
  persistDatabase();
}

export function ensureLocalDatabase(): LocalDatabase {
  return getDatabase();
}
