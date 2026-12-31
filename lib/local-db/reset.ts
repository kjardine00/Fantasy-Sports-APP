import { resetDemoDatabase } from "./store";
import { clearLocalSession } from "./session";

/**
 * Restore the JSON seed into localStorage.
 * The visible Reset demo control can call this from the banner workstream.
 */
export function resetDemo(): void {
  resetDemoDatabase();
  clearLocalSession();
}
