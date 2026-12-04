![THIS IS NOT A FINISHED PROJECT. THE AI HAS NOT BEEN IMPLEMENTED YET.](assets/project-status.png)

[![Kreationale. Find the next step. A WCTD 2026 Hackathon Team 01 project. Open the live prototype.](assets/kreationale-cover.svg)](https://kreflux.com/kreationale-hackathon/)

# Kreationale

**Created by WCTD 2026 Hackathon Team 01.**

A free math tutor prototype that helps students reason through problems with adjustable hints. The live demo uses on-device hints and screens draft responses with KreGuard. Cloud AI is not enabled.

**[Try the live prototype](https://kreflux.com/kreationale-hackathon/)** · [Source](kreationale/) · [UN SDG 4: Quality Education](https://sdgs.un.org/goals/goal4)

<details>
<summary><strong>Run locally and check the build</strong></summary>

Install Node.js and pnpm, then run:

```sh
cd kreationale
pnpm install --frozen-lockfile
pnpm dev
```

Checks: `pnpm typecheck`, `pnpm test`, and `pnpm build`.

</details>

<details>
<summary><strong>Kreflux technology, policies, and training plans</strong></summary>

Team 01 builds the interface, hint ladder, and on-device demo. The optional cloud integration uses [Kreflux AI](https://kreflux.com/). If enabled and used, it sends the problem and the student's messages to Kreflux. On-device hints do not send tutoring requests to Kreflux.

For Kreflux-powered features, see the [Terms of Service](https://kreflux.com/terms), [Acceptable Use Policy](https://kreflux.com/acceptable-use), and [Privacy Policy](https://kreflux.com/privacy). These apply to the Kreflux services they cover, not to all parts of the project.

Possible fine-tuning infrastructure: [Runpod B300 or A100 GPUs](https://www.runpod.io/gpu-models), [Google Colab A100 or G4 runtimes](https://colab.research.google.com/notebooks/relnotes.ipynb), or Kreflux infrastructure, subject to access and availability. No platform has been selected and fine-tuning has not started.

</details>

---

**© 2026 WCTD 2026 Hackathon Team 01. All rights reserved.**

No copying or reuse of the team's original Kreationale code, designs, or materials without prior permission, except as permitted by law. Third-party materials remain subject to their own licenses.
