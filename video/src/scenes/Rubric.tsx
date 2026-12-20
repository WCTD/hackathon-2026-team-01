import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Shine, Tilt } from "../fx";
import { C, gold } from "../theme";
import { Eyebrow, Heading, Mono, Rise, Scene, lerp, ramp } from "../ui";
import type { SceneProps } from "./Opening";

type Card = { cue: string; label: string; body: string; figure?: string; mono?: boolean };
type Board = { eyebrow: string; title: string; cards: Card[]; columns?: number };

const BOARDS: Record<string, Board> = {
  evidence: {
    eyebrow: "Social issue: UN SDG 4, Quality Education",
    title: "The gap, measured by the UN.",
    cards: [
      { cue: "v1", label: "SDG 4, target 4.1", body: "Free, equitable, quality schooling that leads to real learning, by 2030." },
      { cue: "v2", label: "Indicator 4.1.1", body: "Share of students at minimum proficiency in reading and mathematics." },
      { cue: "v3", label: "UNESCO estimate", figure: "617M", body: "children and adolescents below that minimum." },
      { cue: "v4", label: "Who gets help", body: "Tutoring is bought. Free chatbots do the work instead of teaching it." },
    ],
  },
  fit: {
    eyebrow: "SDG 4, feature by feature",
    title: "Each feature answers one part of the problem.",
    cards: [
      { cue: "f2", label: "Problem: copying", body: "Hint ladder. The student does every step, so practice builds proficiency." },
      { cue: "f3", label: "Problem: answer-dumping AI", body: "Sealed key. The tutor never receives the answer it could leak." },
      { cue: "f4", label: "Problem: cost", body: "On-device model. No fee per question, no account, offline after one download." },
      { cue: "f5", label: "Problem: old hardware", body: "Q5 or Q4 weights, or hint cards that need no model at all." },
    ],
  },
  whyai: {
    eyebrow: "AI in the solution",
    title: "What the model does, and why a card is not enough.",
    columns: 3,
    cards: [
      { cue: "w1", label: "Reads", body: "The problem, the hint level, and the student's last message." },
      { cue: "w2", label: "Is told", body: "The checker's verdict: correct step, wrong step, or answer request." },
      { cue: "w3", label: "Writes", body: "One short reply at that rung. KreGuard checks it before release." },
      { cue: "w4", label: "The simpler tool", body: "Authored hint cards. Kept as the fallback." },
      { cue: "w5", label: "What students type", body: "\"im stuk\"  \"why did we divide by 8?\"  \"2x = 12\"", mono: true },
      { cue: "w6", label: "Without the model", body: "Every message gets the same card. The tutor stops listening." },
    ],
  },
  social: {
    eyebrow: "Social platform integration",
    title: "Share progress, never answers.",
    columns: 3,
    cards: [
      { cue: "x1", label: "Audience", body: "Students, reached through teachers, classmates and family." },
      { cue: "x2", label: "Built", body: "Google Classroom, WhatsApp and the device share sheet, after a solved question." },
      { cue: "x3", label: "Why these two", body: "One Classroom post reaches a class. WhatsApp is where families talk, on low-cost phones." },
      { cue: "x4", label: "Left out on purpose", body: "Public feeds. Most of the audience is under their minimum age." },
      { cue: "x5", label: "share.ts, tested", body: "classroom.google.com/share?url=...\nwa.me/?text=...\nNo digits, so no answer.", mono: true },
    ],
  },
  scale: {
    eyebrow: "Impact: scale and success thresholds",
    title: "Who, how many, and how it is judged.",
    columns: 3,
    cards: [
      { cue: "k1", label: "One teacher post", figure: "150", body: "students: five classes of thirty." },
      { cue: "k2", label: "One district", figure: "120,000", body: "students: 20 schools, 40 math teachers each." },
      { cue: "k3", label: "Solved by the student", figure: "60%+", body: "of started problems, in a pilot." },
      { cue: "k4", label: "Replies with the answer", figure: "<1%", body: "of released replies, logged by KreGuard." },
      { cue: "k5", label: "Lesson pass rate", figure: "+10 pts", body: "eight of ten correct, against the same lessons without the tutor." },
    ],
  },
  moments: {
    eyebrow: "AI as a teammate: what was kept, changed, rejected",
    title: "Three decisions about the AI's work.",
    cards: [
      { cue: "y2", label: "Accepted", body: "Brief: train a tutoring adapter on LFM3 and measure it with KreGuard. Shipped." },
      { cue: "y3", label: "Rejected", body: "DPO pass: leaks 1.7% to 1.0%, but 49 ordinary replies opened with a refusal." },
      { cue: "y4", label: "Changed", body: "A system prompt hiding the answer became a sealed key of salted hashes." },
      { cue: "y5", label: "Learned", body: "Fast, and sometimes confidently wrong. A test, a measurement or a screenshot comes first." },
    ],
  },
  collab: {
    eyebrow: "Collaboration and outside feedback",
    title: "Public reviews, public fixes.",
    columns: 3,
    cards: [
      { cue: "o1", label: "Channel", body: "Pull requests and comments on GitHub. Every change has a record." },
      { cue: "o2", label: "PR #1 and PR #2", body: "Clipped E in the banner. Clipped tutor label. Both fixed and merged." },
      { cue: "o3", label: "Post-merge comment", body: "Azure still served the old build. Rechecked on the live site." },
    ],
  },
  members: {
    eyebrow: "Team member contributions",
    title: "Who built what, from the commit history.",
    columns: 3,
    cards: [
      { cue: "n2", label: "Destructive-Entity", body: "Hint engine, sealing, KreGuard, router, trained adapter, Math Playground integration, site, videos." },
      { cue: "n3", label: "Charles Wu, Ultra2212", body: "KreGuard: Italian words, other-script digits, answer-request screen, guard report. Prime hunt scoring. PRs #3 #6 #7 #9." },
      { cue: "n4", label: "Chen-Li Chan, 4BN0", body: "Prime hunt counter, Fraction pizza lock, Open Ocean theme, spelling, map layering, Blocklands crafting. PRs #4 #5 #8." },
    ],
  },
  next: {
    eyebrow: "Team presentation videos",
    title: "Next: the code review.",
    columns: 1,
    cards: [{ cue: "z1", label: "Second video, 6 to 8 minutes", body: "The tutor loop, the seal, KreGuard, and the bugs fixed on the way." }],
  },
};

const BoardScene: React.FC<SceneProps & { board: Board }> = ({ t, board }) => {
  const frame = useCurrentFrame();
  const columns = board.columns ?? 2;
  const width = (1660 - (columns - 1) * 24) / columns;
  const active = board.cards.reduce((current, card, i) => (frame >= t.at(card.cue) - 6 ? i : current), -1);
  return (
    <Scene frames={t.frames}>
      <AbsoluteFill style={{ padding: "150px 130px 190px", perspective: 1600 }}>
        <Rise at={2}>
          <Eyebrow>{board.eyebrow}</Eyebrow>
        </Rise>
        <Rise at={6}>
          <Heading size={64} style={{ marginTop: 18, maxWidth: 1500 }}>
            {board.title}
          </Heading>
        </Rise>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 44 }}>
          {board.cards.map((card, i) => {
            const at = t.at(card.cue) - 6;
            const on = i === active;
            const past = ramp(frame, at, 14);
            return (
              <Tilt key={card.cue} at={at} ry={i % 2 ? 16 : -16} seed={i} style={{ width }}>
                <div
                  style={{
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    minHeight: columns === 1 ? 220 : 190,
                    padding: "26px 30px",
                    borderRadius: 26,
                    background: C.surface,
                    border: `1.5px solid ${on ? gold(0.75) : C.line}`,
                    boxShadow: on ? `0 0 80px ${gold(0.12)}` : undefined,
                    opacity: lerp(past, 0, on ? 1 : 0.62),
                  }}
                >
                  <Mono style={{ color: on ? C.gold : C.muted, fontSize: 22 }}>{card.label}</Mono>
                  {card.figure ? <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.05em", color: on ? C.text : C.muted }}>{card.figure}</div> : null}
                  {card.mono ? (
                    <Mono style={{ whiteSpace: "pre-wrap", fontSize: 26, lineHeight: 1.45, color: C.text }}>{card.body}</Mono>
                  ) : (
                    <div style={{ fontSize: card.figure ? 28 : 34, fontWeight: 500, lineHeight: 1.28, letterSpacing: "-0.02em" }}>{card.body}</div>
                  )}
                  <Shine at={at + 8} radius={26} />
                </div>
              </Tilt>
            );
          })}
        </div>
      </AbsoluteFill>
    </Scene>
  );
};

export const boardScenes: Record<string, React.FC<SceneProps>> = Object.fromEntries(
  Object.entries(BOARDS).map(([id, board]) => {
    const Component: React.FC<SceneProps> = ({ t }) => <BoardScene t={t} board={board} />;
    Component.displayName = `Board(${id})`;
    return [id, Component];
  }),
);

const CHAPTERS: [string[], string][] = [
  [["hook", "problem", "evidence", "fit"], "Social issue and UN SDG 4"],
  [["title", "ladder", "playground", "demo", "sealed", "whyai", "model", "measured"], "AI in the solution"],
  [["social"], "Social platform integration"],
  [["impact", "scale"], "Impact"],
  [["team", "moments"], "AI as a teammate"],
  [["collab"], "Collaboration with other teams"],
  [["members"], "Team member contributions"],
  [["next", "close"], "Presentation videos"],
];
export const chapterOf = (id: string) => CHAPTERS.find(([ids]) => ids.includes(id))?.[1] ?? "";
