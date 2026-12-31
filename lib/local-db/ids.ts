export const LOCAL_DB_STORAGE_KEY = "fantasy-mssb-demo-db-v1";
export const LOCAL_SESSION_STORAGE_KEY = "fantasy-mssb-demo-session";
export const LOCAL_DB_EVENT = "fantasy-mssb-demo-db-changed";

export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
