import { useCallback, useEffect, useRef, useState } from "react";

const SITE_KEY = "0x4AAAAAAG4PsxWjBmJgrDs2";
/** How long a turn waits for the student to finish an interactive check before falling back. */
const WAIT_MS = 45_000;

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

/** "checking" while Cloudflare runs, "interactive" when the student has to tick the box, "ready" with a token in hand. */
export type VerificationState = "off" | "checking" | "interactive" | "ready" | "error";

let loader: Promise<TurnstileApi> | undefined;
function load(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!loader) loader = new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Verification unavailable"));
    script.onerror = () => reject(new Error("Verification unavailable"));
    document.head.appendChild(script);
  }).catch((error: unknown) => { loader = undefined; throw error; });
  return loader;
}

/**
 * Solves the Turnstile check when cloud mode turns on, before the student
 * sends anything, so a turn normally finds a token waiting. Tokens are single
 * use: taking one resets the widget, which fetches the next in the background.
 * A turn that arrives first waits for the check, including a checkbox click.
 */
export function useTurnstile(enabled: boolean) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const waiters = useRef<((value: string | null) => void)[]>([]);
  const failed = useRef(false);
  const [state, setState] = useState<VerificationState>("checking");

  const take = useCallback((): string | null => {
    const value = token.current;
    token.current = null;
    if (!value) return null;
    setState("checking");
    try { if (widget.current) window.turnstile?.reset(widget.current); } catch { setState("error"); }
    return value;
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const settle = (value: string | null) => { const list = waiters.current; waiters.current = []; for (const wait of list) wait(value); };
    void load().then((api) => {
      if (!active || !container.current) return;
      setState("checking");
      widget.current = api.render(container.current, {
        sitekey: SITE_KEY, action: "tutor", appearance: "interaction-only",
        retry: "auto", "refresh-expired": "auto", "refresh-timeout": "auto",
        callback: (value: string) => {
          token.current = value;
          failed.current = false;
          setState("ready");
          const next = waiters.current.shift();
          if (next) next(take());
        },
        "before-interactive-callback": () => setState("interactive"),
        "after-interactive-callback": () => setState("checking"),
        "expired-callback": () => { token.current = null; setState("checking"); },
        "timeout-callback": () => { token.current = null; setState("interactive"); },
        "unsupported-callback": () => { failed.current = true; setState("error"); settle(null); },
        "error-callback": () => { token.current = null; failed.current = true; setState("error"); settle(null); },
      });
    }).catch(() => { failed.current = true; if (active) setState("error"); settle(null); });
    return () => {
      active = false;
      settle(null);
      token.current = null;
      failed.current = false;
      if (widget.current) { try { window.turnstile?.remove(widget.current); } catch { /* already gone */ } }
      widget.current = null;
    };
  }, [enabled, take]);

  const getToken = useCallback((): Promise<string | null> => {
    if (token.current) return Promise.resolve(take());
    if (failed.current) {
      if (!widget.current) return Promise.resolve(null);
      failed.current = false;
      setState("checking");
      try { window.turnstile?.reset(widget.current); } catch { return Promise.resolve(null); }
    }
    return new Promise((resolve) => {
      const waiter = (value: string | null) => { clearTimeout(timer); resolve(value); };
      const timer = setTimeout(() => { waiters.current = waiters.current.filter((w) => w !== waiter); resolve(null); }, WAIT_MS);
      waiters.current.push(waiter);
    });
  }, [take]);

  return { container, getToken, state: enabled ? state : "off" as VerificationState };
}
