import { LOCAL_DB_EVENT } from "./ids";

export function emitLocalDbChange(detail?: { table?: string }): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(LOCAL_DB_EVENT, { detail }));
}

export function subscribeLocalDbChange(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const handler = () => listener();
  window.addEventListener(LOCAL_DB_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(LOCAL_DB_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}
