import { useCallback, useEffect, useRef } from "react";

const SITE_KEY = "0x4AAAAAAG4PsxWjBmJgrDs2";
type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  execute: (id: string) => void;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global { interface Window { turnstile?: TurnstileApi } }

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

export function useTurnstile(enabled: boolean) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const pending = useRef<((token: string | null) => void) | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void load().then((api) => {
      if (!active || !container.current) return;
      widget.current = api.render(container.current, {
        sitekey: SITE_KEY, action: "tutor", execution: "execute", appearance: "interaction-only",
        callback: (token: string) => { pending.current?.(token); pending.current = null; },
        "error-callback": () => { pending.current?.(null); pending.current = null; },
        "expired-callback": () => { pending.current?.(null); pending.current = null; },
      });
    }).catch(() => { pending.current?.(null); pending.current = null; });
    return () => {
      active = false; pending.current?.(null); pending.current = null;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [enabled]);
  const getToken = useCallback(async (): Promise<string | null> => {
    try { await load(); } catch { return null; }
    const api = window.turnstile; const id = widget.current;
    if (!api || !id || pending.current) return null;
    return new Promise((resolve) => {
      const timeout = setTimeout(() => { pending.current = null; resolve(null); }, 20_000);
      pending.current = (value) => { clearTimeout(timeout); resolve(value); };
      try { api.reset(id); api.execute(id); } catch { pending.current?.(null); pending.current = null; }
    });
  }, []);
  return { container, getToken };
}
