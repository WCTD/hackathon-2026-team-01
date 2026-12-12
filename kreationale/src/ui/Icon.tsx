const paths = {
  forward: "M3.5 12h17m-7-7 7 7-7 7",
  back: "M20.5 12h-17m7 7-7-7 7-7",
  diagonal: "M5 19 19 5M6 5h13v13",
  down: "m6 9 6 6 6-6",
  close: "m5 5 14 14M19 5 5 19",
  menu: "M3 8h18M3 16h18",
  moon: "M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z",
  sun: "M16.2 12A4.2 4.2 0 1 1 7.8 12a4.2 4.2 0 0 1 8.4 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5",
  rotate: "M2.5 12c0-2.45 4.25-4.5 9.5-4.5s9.5 2.05 9.5 4.5-4.25 4.5-9.5 4.5c-2.95 0-5.05-.53-6.75-1.42m.5 3.82-1.5-4.4 4.3-1.5",
  reset: "M3 5v5h5M3.5 9a9 9 0 1 1 .25 7",
  lock: "M7 10V7a5 5 0 1 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14.5v2",
  open: "M8 10V7a5 5 0 0 1 9.5-2M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM12 14.5v2",
  play: "M7.5 5.5a1 1 0 0 1 1.5-.86l11 6.5a1 1 0 0 1 0 1.72l-11 6.5a1 1 0 0 1-1.5-.86Z",
  send: "M12 21V3M5 10l7-7 7 7",
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} fill={name === "play" ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
