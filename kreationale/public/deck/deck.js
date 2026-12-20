(() => {
  const root = document.documentElement;
  const body = document.body;
  const frames = [...document.querySelectorAll(".frame")];
  const total = frames.length;
  const params = new URLSearchParams(location.search);
  const printMode = params.has("print");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const hud = $("hud");
  let index = 0;
  let listMode = false;
  let observer = null;

  frames.forEach((frame, i) => {
    frame.querySelectorAll(".r").forEach((el, k) => el.style.setProperty("--d", `${Math.min(k, 9) * 90 + 120}ms`));
    const slide = frame.querySelector(".slide");
    slide.setAttribute("aria-label", `${i + 1} of ${total}: ${slide.getAttribute("aria-label")}`);
  });

  const format = (value, dec) => dec ? value.toFixed(dec) : Math.round(value).toLocaleString("en-US");

  function runCounters(frame) {
    if (printMode || reduced) return;
    frame.querySelectorAll(".n").forEach((el) => {
      const to = parseFloat(el.dataset.to);
      const from = parseFloat(el.dataset.from || "0");
      const dec = parseInt(el.dataset.dec || "0", 10);
      const delay = parseFloat(getComputedStyle(el.closest(".r") || el).getPropertyValue("--d")) || 0;
      const duration = 1500;
      el.textContent = format(from, dec);
      const start = performance.now() + delay;
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / duration));
        const eased = 1 - Math.pow(1 - t, 4);
        el.textContent = format(from + (to - from) * eased, dec);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  function layout() {
    const vw = innerWidth;
    const vh = innerHeight;
    const nextList = !printMode && vw < 900 && vw / vh < 1.05;
    if (nextList !== listMode) {
      listMode = nextList;
      body.classList.toggle("list", listMode);
      if (listMode) enterList(); else leaveList();
    }
    if (listMode) {
      root.style.setProperty("--s", "1");
      return;
    }
    const s = printMode ? 1 : Math.min(vw / 1920, vh / 1080);
    root.style.setProperty("--s", String(s));
    root.style.setProperty("--ox", `${printMode ? 0 : (vw - 1920 * s) / 2}px`);
    root.style.setProperty("--oy", `${printMode ? 0 : (vh - 1080 * s) / 2}px`);
  }

  function setInert(frame, hidden) {
    frame.inert = hidden;
    frame.setAttribute("aria-hidden", hidden ? "true" : "false");
  }

  function go(n, fromHash) {
    index = Math.max(0, Math.min(total - 1, n));
    frames.forEach((frame, i) => {
      const active = i === index;
      const was = frame.classList.contains("on");
      frame.classList.toggle("on", active);
      setInert(frame, !active);
      if (active && !was) runCounters(frame);
    });
    $("count").textContent = `${index + 1} / ${total}`;
    $("bar").style.width = `${((index + 1) / total) * 100}%`;
    $("prev").disabled = index === 0;
    $("next").disabled = index === total - 1;
    if (!fromHash) history.replaceState(null, "", `${location.pathname}${location.search}#${index + 1}`);
  }

  function enterList() {
    frames.forEach((frame) => { frame.classList.remove("on"); setInert(frame, false); });
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !entry.target.classList.contains("on")) {
          entry.target.classList.add("on");
          runCounters(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    frames.forEach((frame) => observer.observe(frame));
    const target = frames[index];
    if (index > 0) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }

  function leaveList() {
    if (observer) observer.disconnect();
    observer = null;
    go(index, true);
  }

  function setTheme(light) {
    body.classList.toggle("light", light);
    $("theme").setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    document.querySelector('meta[name="theme-color"]').setAttribute("content", light ? "#f5f5f7" : "#000000");
  }

  let idleTimer = 0;
  function wake() {
    hud.classList.remove("idle");
    clearTimeout(idleTimer);
    if (!listMode) idleTimer = setTimeout(() => { if (!hud.matches(":focus-within")) hud.classList.add("idle"); }, 2600);
  }

  if (printMode) {
    body.classList.add("print");
    frames.forEach((frame) => { frame.classList.add("on"); frame.inert = false; });
  }

  setTheme(params.get("theme") === "light");
  layout();
  if (!printMode && !listMode) {
    const start = parseInt(location.hash.slice(1), 10);
    go(Number.isFinite(start) ? start - 1 : 0, true);
  }
  wake();

  addEventListener("resize", layout);
  addEventListener("hashchange", () => {
    const n = parseInt(location.hash.slice(1), 10);
    if (Number.isFinite(n) && !listMode) go(n - 1, true);
  });
  addEventListener("mousemove", wake, { passive: true });

  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const onControl = e.target.closest && e.target.closest("button, a");
    if (onControl && (e.key === "Enter" || e.key === " ")) return;
    const key = e.key;
    if (key === "t" || key === "T") { setTheme(!body.classList.contains("light")); return; }
    if (key === "f" || key === "F") { toggleFullscreen(); return; }
    if (listMode) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(key)) { e.preventDefault(); go(index + 1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(key)) { e.preventDefault(); go(index - 1); }
    else if (key === "Home") { e.preventDefault(); go(0); }
    else if (key === "End") { e.preventDefault(); go(total - 1); }
  });

  $("deck").addEventListener("click", (e) => {
    if (listMode || e.target.closest("a, button")) return;
    go(e.clientX < innerWidth * 0.25 ? index - 1 : index + 1);
  });

  let touchX = 0;
  let touchY = 0;
  addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; wake(); }, { passive: true });
  addEventListener("touchend", (e) => {
    if (listMode) return;
    const dx = e.changedTouches[0].clientX - touchX;
    const dy = e.changedTouches[0].clientY - touchY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
  }

  $("prev").addEventListener("click", () => go(index - 1));
  $("next").addEventListener("click", () => go(index + 1));
  $("theme").addEventListener("click", () => setTheme(!body.classList.contains("light")));
  $("fs").addEventListener("click", toggleFullscreen);
})();
