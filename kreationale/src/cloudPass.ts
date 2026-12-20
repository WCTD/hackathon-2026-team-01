/**
 * Holds the signed pass the cloud route returns after a Turnstile check, so
 * later turns skip the challenge until it expires. The route binds the pass to
 * the client address and signs it, so the browser cannot extend or forge one.
 * It lives for the tab only.
 */
const STORAGE_KEY = "kreationale.cloudPass";
const SHAPE = /^v1\.(\d{13})\.[\w-]{43}$/;
/** Drop a pass slightly early so a turn in flight does not arrive with one that just lapsed. */
const MARGIN_MS = 30_000;

let memory: string | null = null;

function expiry(pass: string): number {
  return Number(SHAPE.exec(pass)?.[1] ?? 0);
}

export function clearPass(): void {
  memory = null;
  try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* storage unavailable */ }
}

export function readPass(now = Date.now()): string | null {
  let pass = memory;
  if (!pass) { try { pass = sessionStorage.getItem(STORAGE_KEY); } catch { pass = null; } }
  if (!pass || expiry(pass) - MARGIN_MS <= now) {
    if (pass) clearPass();
    return null;
  }
  memory = pass;
  return pass;
}

export function savePass(pass: unknown): void {
  if (typeof pass !== "string" || !SHAPE.test(pass)) return;
  memory = pass;
  try { sessionStorage.setItem(STORAGE_KEY, pass); } catch { /* memory copy still works */ }
}
