![THIS IS NOT A FINISHED PROJECT. THE AI HAS NOT BEEN IMPLEMENTED YET.](assets/project-status.svg)

# Kreationale

**Created by WCTD 2026 Hackathon Team 01.** If you reference or build on Kreationale, credit Team 01 and link to this repository. Please do not present this work as your own.

Kreationale is a free AI tutoring project that guides students through math problems with adjustable hints and step-by-step reasoning instead of simply giving answers. It supports equitable access to quality education (UN SDG 4).

## Project

- **Guided tutoring:** Choose a practice problem, show your work, and request a hint at the level you need.
- **KreGuard:** Screens tutor responses for answer leakage and other rule violations. It is not guaranteed to catch every leak.
- **Routing:** The project includes a device-based authored tutor and an optional cloud route. The browser model and fine-tuning have not yet been verified.

## Source and local development

The application is in [kreationale/](kreationale/). Install Node.js and pnpm, then run:

```sh
cd kreationale
pnpm install --frozen-lockfile
pnpm dev
```

Run checks with `pnpm typecheck`, `pnpm test`, and `pnpm build`. The original WCTD website and deployment workflow have not yet been configured to deploy the Kreationale app.

## References

- [We Connect The Dots Hack-A-Thon](https://www.we-connect-the-dots.org/hack-a-thon-ages-13-18)
- [UN Sustainable Development Goal 4](https://sdgs.un.org/goals/goal4)
- [Kreflux documentation](https://kreflux.com/docs)
- [LFM3-1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B)
