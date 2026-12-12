import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

const links = [
  ["top", "Overview"],
  ["tutor", "Tutor"],
  ["kreguard", "KreGuard"],
  ["routing", "Routing"],
  ["model", "The model"],
  ["limits", "Limits"],
] as const;

const playground = `${import.meta.env.BASE_URL}playground/`;

export function Navigation({ dark, toggle }: { dark: boolean; toggle: () => void }) {
  const [active, setActive] = useState<string>("top");
  const [panel, setPanel] = useState<"menu" | "research" | null>(null);
  const bar = useRef<HTMLElement>(null);
  const research = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const label = dark ? "Switch to light theme" : "Switch to dark theme";

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id)).reverse();
    let frame = 0;
    function measure() {
      frame = 0;
      const visible = sections.find((s) => s && s.getBoundingClientRect().top <= window.innerHeight * .34);
      setActive(visible?.id ?? "top");
    }
    function request() { if (!frame) frame = requestAnimationFrame(measure); }
    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!panel) return;
    function outside(event: Event) {
      if (!bar.current?.contains(event.target as Node)) setPanel(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      (panel === "menu" ? menu : research).current?.focus();
      setPanel(null);
    }
    function collapse() { setPanel(null); }
    const mobile = matchMedia("(max-width: 55rem)");
    mobile.addEventListener("change", collapse);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      mobile.removeEventListener("change", collapse);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [panel]);

  const anchors = links.map(([id, text]) => (
    <a key={id} href={`#${id}`} aria-current={id === active ? "location" : undefined} onClick={() => setPanel(null)}>{text}</a>
  ));
  const launch = <a className="button launch" href={playground}>Math Playground <Icon name="diagonal" size={17} /></a>;

  return (
    <header ref={bar} className="top">
      <div className="wrap top-inner">
        <a className="brand" href="#top" aria-label="Kreationale, back to top" onClick={() => setPanel(null)}>
          <span className="mark" aria-hidden="true"><i /><i /><i /></span>Kreationale
        </a>
        <nav className="desktop-nav" aria-label="Sections">
          {anchors.slice(0, 3)}
          <div className="research">
            <button type="button" ref={research} className={links.slice(3).some(([id]) => active === id) ? "current" : undefined} aria-controls="research-links" aria-expanded={panel === "research"} onClick={() => setPanel(panel ? null : "research")}>
              Research <Icon name="down" size={16} />
            </button>
            <div className="flyout" id="research-links" hidden={panel !== "research"}>{anchors.slice(3)}</div>
          </div>
        </nav>
        <div className="top-actions">
          <button type="button" className="theme round" onClick={() => { setPanel(null); toggle(); }} aria-label={label} title={label}>
            <Icon name={dark ? "sun" : "moon"} />
          </button>
          {launch}
          <button ref={menu} type="button" className="menu-toggle round" aria-controls="compact-nav" aria-expanded={panel === "menu"} aria-label={panel ? "Close navigation" : "Open navigation"} onClick={() => setPanel(panel ? null : "menu")}>
            <Icon name={panel ? "close" : "menu"} />
          </button>
        </div>
        <nav id="compact-nav" className="flyout compact-nav" aria-label="Sections" hidden={panel !== "menu"}>{anchors}{launch}</nav>
      </div>
    </header>
  );
}
