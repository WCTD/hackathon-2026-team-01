import { useCallback, useEffect, useRef, useState } from "react";
import { readPass } from "./cloudPass";

const SITE_KEY = "0x4AAAAAAG4PsxWjBmJgrDs2";
/** The longest a turn waits for a silent check before falling back. A check that needs a click is not waited for. */
const WAIT_MS = 15_000;

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

/** "checking" while Cloudflare runs, "interactive" when the student has to tick the box, "ready" with a token or pass in hand. */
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
 * Runs the Turnstile check only when the tab has no valid cloud pass. The
 * first verified turn earns a pass from the route, which covers later turns,
 * so a student ticks the box once per pass rather than once per turn.
 *
 * A turn never waits on an unticked box: it falls back at once, and the box
 * stays up for the next send.
 *
 * Tokens are single use. A spent widget is left alone instead of being reset
 * straight away, because a reset can raise a fresh checkbox for a token
 * nobody needs. It is reset only when a turn actually asks for a new token.
 */
export function useTurnstile(enabled: boolean) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const spent = useRef(false);
  const failed = useRef(false);
  const needsClick = useRef(false);
  const mounting = useRef(false);
  const active = useRef(false);
  const waiters = useRef<((value: string | null) => void)[]>([]);
  const [state, setState] = useState<VerificationState>("checking");

  const settle = useCallback((value: string | null) => {
    const list = waiters.current;
    waiters.current = [];
    for (const wait of list) wait(value);
  }, []);

  const take = useCallback((): string | null => {
    const value = token.current;
    token.current = null;
    if (value) spent.current = true;
    return value;
  }, []);

  const mount = useCallback(() => {
    if (widget.current || mounting.current) return;
    mounting.current = true;
    void load().then((api) => {
      mounting.current = false;
      if (!active.current || !container.current || widget.current) return;
      widget.current = api.render(container.current, {
        sitekey: SITE_KEY, action: "tutor", appearance: "interaction-only",
        retry: "auto", "refresh-expired": "never", "refresh-timeout": "auto",
        callback: (value: string) => {
          token.current = value;
          spent.current = false;
          failed.current = false;
          needsClick.current = false;
          setState("ready");
          const next = waiters.current.shift();
          if (next) next(take());
        },
        "before-interactive-callback": () => { needsClick.current = true; setState("interactive"); settle(null); },
        "after-interactive-callback": () => { needsClick.current = false; setState("checking"); },
        "expired-callback": () => { token.current = null; spent.current = true; },
        "timeout-callback": () => { token.current = null; needsClick.current = true; setState("interactive"); settle(null); },
        "unsupported-callback": () => { needsClick.current = false; failed.current = true; setState("error"); settle(null); },
        "error-callback": () => { token.current = null; needsClick.current = false; failed.current = true; setState("error"); settle(null); },
      });
    }).catch(() => {
      mounting.current = false;
      failed.current = true;
      if (active.current) setState("error");
      settle(null);
    });
  }, [settle, take]);

  useEffect(() => {
    if (!enabled) return;
    active.current = true;
    if (!readPass()) mount();
    return () => {
      active.current = false;
      mounting.current = false;
      settle(null);
      token.current = null;
      spent.current = false;
      failed.current = false;
      needsClick.current = false;
      if (widget.current) { try { window.turnstile?.remove(widget.current); } catch { /* already gone */ } }
      widget.current = null;
    };
  }, [enabled, mount, settle]);

  const getToken = useCallback((): Promise<string | null> => {
    if (token.current) return Promise.resolve(take());
    // The box is up and unticked. Resetting or waiting here would only stall the turn.
    if (needsClick.current) return Promise.resolve(null);
    if (!widget.current) {
      failed.current = false;
      setState("checking");
      mount();
    } else if (spent.current || failed.current) {
      spent.current = false;
      failed.current = false;
      setState("checking");
      try { window.turnstile?.reset(widget.current); } catch { return Promise.resolve(null); }
    }
    return new Promise((resolve) => {
      const waiter = (value: string | null) => { clearTimeout(timer); resolve(value); };
      const timer = setTimeout(() => { waiters.current = waiters.current.filter((w) => w !== waiter); resolve(null); }, WAIT_MS);
      waiters.current.push(waiter);
    });
  }, [mount, take]);

  return { container, getToken, state: enabled ? state : "off" as VerificationState };
}
