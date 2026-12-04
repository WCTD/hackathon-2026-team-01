![THIS IS NOT A FINISHED PROJECT. THE AI HAS NOT BEEN IMPLEMENTED YET.](assets/project-status.svg)

# Kreationale

> **Find the next step.** A free math tutor that helps students reason through a problem instead of handing them the answer.

## Created by WCTD 2026 Hackathon Team 01

[Prototype](#prototype) · [Run locally](#run-locally) · [Copyright and permissions](#copyright-and-permissions)

---

## Prototype

Pick a practice problem, show your work, and choose how much help you want.

| Feature | Current status |
| :--- | :--- |
| **Hint ladder** | Try a nudge, a concept, the next step, or a worked example. |
| **KreGuard** | Screens drafts for answer leakage. It can miss some forms of leakage. |
| **AI tutor** | The demo uses authored hints on the device. The browser model and its fine-tuning are not implemented. |

Kreationale supports [UN Sustainable Development Goal 4: Quality Education](https://sdgs.un.org/goals/goal4).

## Run locally

The application lives in [`kreationale/`](kreationale/). With Node.js and pnpm installed:

```sh
cd kreationale
pnpm install --frozen-lockfile
pnpm dev
```

To check the project, run `pnpm typecheck`, `pnpm test`, and `pnpm build`.

[Hackathon](https://www.we-connect-the-dots.org/hack-a-thon-ages-13-18) · [Kreflux docs](https://kreflux.com/docs) · [LFM3-1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B)

---

## Copyright and permissions

**© 2026 WCTD 2026 Hackathon Team 01. All rights reserved.**

You may not copy or reuse the original Kreationale code, designs, or written materials without prior permission from Team 01, except where otherwise permitted by applicable law. Third-party materials remain subject to their own licenses.
