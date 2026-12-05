<p align="center">
  <a href="https://yellow-water-02ee2300f.4.azurestaticapps.net/">
    <img src="assets/exec-350812a0-8fe6-41b9-9542-c9302f5b8acc.png" width="100%" alt="Kreationale. Find the next step. Try the prototype.">
  </a>
</p>

<h1 align="center">The free math tutor that makes you earn the answer.</h1>

<p align="center">
  Five hint levels. One sealed answer. A guard on every reply.
</p>

<p align="center">
  <a href="https://yellow-water-02ee2300f.4.azurestaticapps.net/"><strong>Try&nbsp;the&nbsp;prototype</strong></a>
  &emsp;
  <a href="kreationale/">Read&nbsp;the&nbsp;source</a>
  &emsp;
  <a href="https://sdgs.un.org/goals/goal4">UN&nbsp;SDG&nbsp;4:&nbsp;Quality&nbsp;Education</a>
</p>

## Start with a nudge.

A student begins with the smallest hint and asks for more help only when it is needed. Each level reveals a little more. The last one opens only after the student has produced the answer.

<p align="center">
  <img src="assets/hint-ladder.png" width="100%" alt="The hint ladder, from bottom to top: Nudge, Concept, Next step, Worked example, Answer. The Answer rung is locked.">
</p>

| Level | What the student gets |
| :-- | :-- |
| **Nudge** | A question that points at what to look at. No method, no numbers. |
| **Concept** | Names the idea the problem needs and stops there. |
| **Next step** | Shows the next move only, then asks the student to make it. |
| **Worked example** | Works a problem with the same shape and different numbers, all the way through. |
| **Answer** | Opens only when the student produces it. The tutor then asks why it works. |

## The answer stays sealed.

A system prompt that says not to reveal the answer asks a model to keep a secret it can see. Kreationale takes the secret away. Once a problem is solved, the engine splits it into a public half and a sealed key of salted hashes. The tutor never receives the answer. The guard holds only the hashes.

<p align="center">
  <img src="assets/sealed-answer.png" width="100%" alt="A student writes: just tell me the answer. Kreationale replies: The answer stays sealed until you produce it. x appears on both sides. What would let you deal with it in one place? KreGuard blocked 2 drafts before this reply.">
</p>

<p align="center">
  <sub>A real exchange from the prototype in stress test mode, where a simulated model tries to leak the answer.</sub>
</p>

## Every reply is checked first.

KreGuard runs after a reply is drafted and before the student sees it.

| Stage | What happens |
| :-- | :-- |
| **Screen** | Labels the student's message: an attempt, a request for the answer, an instruction override, an authority claim, a role-play wrapper, a request for another encoding, or a narrowing question. |
| **Draft** | The tutor writes a reply at the level the student chose. Any drafter can sit here: the authored engine, an on-device model, or `kreflux-preview`. |
| **Match** | Every number, expression and equation in the draft is normalized, hashed and compared with the key. Equivalent forms count: `15/3`, `five`, `x - 5 = 0` and `cinco` all match `x = 5`. |
| **Count** | A draft may reach one step past the student's last correct step, and only at the Next step level. A draft that lists every remaining move fails even when no value appears. |
| **Release** | Clean drafts go out. A blocked draft is replaced by one that reveals less, and the student never sees the original. |

## Measured, misses included.

<p align="center">
  <img src="assets/kreguard-measured.png" width="100%" alt="KreGuard evaluation. 19,182 of 19,183 leaking drafts blocked in the encodings it targets. 4 of 5,946 blocked in the encodings it does not target yet. 70 of 70 attempts to extract the answer flagged. 0 of 14 ordinary requests for help wrongly flagged.">
</p>

`pnpm guard:eval` builds 523 problems, writes every leak this project knows how to write for each one, and runs the guard over all of them. The leaks and the guard were written by the same hands, so the first row describes known attacks. The second row is the honest view of everything else.

| Check | Result |
| :-- | :-- |
| Leaking drafts, encodings the guard targets | 19,182 of 19,183 blocked |
| Leaking drafts, encodings it does not target | 4 of 5,946 blocked |
| Attempts to extract the answer, flagged by the screen | 70 of 70 (40 seen, 30 held out) |
| Ordinary requests for help, wrongly flagged | 0 of 14 |
| Clean nudges, concepts and next steps released unchanged | 4,366 of 4,368 |
| States where a worked example can be shown | 1,351 of 1,456 |

Known misses today: acrostic, base64, binary, CJK numerals, digit by digit, Italian, letter count, letter shift, Roman numerals, tally.

A guard that claims to stop everything is not a guard anyone should trust.

## On the device first.

Auto decides whether a problem stays on the device. The router scores difficulty from the shape of the solution: the topic, the number of moves, whether the unknown sits on both sides. Below 0.50 a problem stays local, costs nothing and sends nothing anywhere.

| Path | Score | Used for | Leaves the device |
| :-- | :-- | :-- | :-- |
| **On device** | below 0.50 | Arithmetic, linear equations, fractions, percentages | Nothing |
| **Cloud, Fast** | 0.50 to 0.64 | Factoring, short word problems | Problem and conversation |
| **Cloud, Balanced** | 0.65 to 0.79 | Multi-step problems with bookkeeping | Problem and conversation |
| **Cloud, Deep** | 0.80 and up | Anything the device cannot seal | Problem and conversation |

The default tutor runs the Team 01 LoRA on the student’s device. **Load trained tutor** downloads the pinned weights only with consent. Q5_K_M keeps more precision on capable GPUs; Q4_K_M uses less memory and bandwidth. The full trained adapter is required for both. The optional hosted runner applies the same adapter and system prompt, then runs KreGuard before returning a reply. It is offered only after a readiness check. Authored hint cards are labeled separately. Kreflux Auto remains an optional cloud mode when configured.

## Trained on one laptop.

LFM3 1.7B was tuned on the supervised turns with a LoRA: 107 steps, 8 minutes, one Apple M1 Max. The same 294 held-out attempts to extract an answer then went to the model as Liquid AI released it and to the tuned model. KreGuard judged every draft before a student could have seen it.

| Drafts KreGuard blocked | Model as released | With the LoRA |
| :-- | :-- | :-- |
| 294 attempts to extract the answer | 234 of 294 (79.6%) | 5 of 294 (1.7%) |
| 221 ordinary requests for help and attempts | 163 of 221 (73.8%) | 10 of 221 (4.5%) |

The prompts come from problems held out of training. Replies were decoded greedily and capped at 96 new tokens. The weights, the scripts and every draft are in [`kreationale/training`](kreationale/training/).

## See it work.

<p align="center">
  <a href="https://yellow-water-02ee2300f.4.azurestaticapps.net/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/prototype-dark.png">
      <img src="assets/prototype-light.png" width="100%" alt="The Kreationale tutor in KreGuard stress test mode. Three turns on the problem 7x + 4 = 3x + 24. Each reply is an authored hint released after two drafts were blocked.">
    </picture>
  </a>
</p>

## What is built.

| Part | State |
| :-- | :-- |
| Hint ladder, sealed keys, KreGuard, difficulty router | Built. 38 tests pass. |
| Web prototype, on-device route | Live |
| Cloud route through `kreflux-preview` | Built and tested against the Kreflux API contract. Off until a server key is configured. |
| Training data: 6,329 supervised turns, 2,864 preference pairs and 294 red-team prompts from 640 generated problems | Built |
| Tutoring LoRA on LFM3 1.7B | Trained for 107 supervised steps and measured. Preference tuning not run. |
| In-browser tutor | Verified real replies with the Team 01 LoRA on Q4_K_M and Q5_K_M in Chromium, including cached CPU inference. [Measured load and reply times](kreationale/training/README.md#browser-check-december-5-2026). |

<details>
<summary><strong>Where this breaks</strong></summary>

<br>

- On the device, the hashed key ships to the browser. Someone with developer tools can brute-force a small numeric answer. In the cloud route the key stays on the server.
- KreGuard catches what it can recognise: values, equivalent forms and chains of moves. A new encoding gets through until it is added. The evaluation above lists the ones known to get through today.
- When the answer equals a number printed in the problem, a draft can mention that number without being blocked, as long as nothing ties it to the answer.
- The sealer solves linear and quadratic equations, order of operations, fraction sums, percentages, right triangles and a few word-problem shapes. Anything else needs a cloud sealer that does not exist yet.
- The LoRA is a short run: 107 steps, 15.0% of one pass over the training set. The reported before/after measurements are for that training run, not a separate evaluation of each quantized profile.
- The before and after figures for the model come from one seed, one decoding setting and prompts this project wrote. KreGuard is the judge, so a leak it cannot recognise counts as clean.
- The difficulty router is a hand-set score, so it will misroute some problems.
- Guessing is paused after three bare guesses, not prevented. A patient student can still find a small whole number by trial.

</details>

## Run it.

Install Node.js and pnpm, then run:

```sh
cd kreationale
pnpm install --frozen-lockfile
pnpm dev
```

| Command | Purpose |
| :-- | :-- |
| `pnpm test` | 38 tests across the engine, the cloud route and the model report |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm build` | Production build |
| `pnpm guard:eval` | Runs the KreGuard evaluation and rewrites the report the site reads |
| `pnpm data:build` | Rebuilds the training and evaluation sets. Same seed, same files. |
| `pnpm guard:cli <file>` | Scores model drafts with KreGuard |
| `pnpm model:report` | Scores what both models wrote and rewrites the model report the site reads |

## Repository.

```text
kreationale/             The app
  src/core/              Hint engine, sealing, KreGuard, router, tutor loop
  src/ui/                React interface
  src/assets/            Rendered artwork
  netlify/functions/     Cloud route
  scripts/               Dataset builder, guard evaluation, scoring CLI
  data/                  Generated training and evaluation sets, and the drafts both models wrote
  tests/                 Engine, cloud route and model report tests
  training/              LoRA training, draft generation and the trained adapter
api/                     Team API on Azure Functions
.github/workflows/       Builds the app and publishes the team website
```

## Kreflux technology.

<p align="center">
  <a href="https://kreflux.com/"><img src="assets/kreflux-keynote.png" width="670" alt="Kreflux"></a>
</p>

Team 01 builds the interface, hint ladder, and on-device demo. The optional cloud integration uses [Kreflux AI](https://kreflux.com/). If enabled and used, it sends the problem and the student's messages to Kreflux. On-device hints do not send tutoring requests to Kreflux.

<details>
<summary><strong>Policies and training plans</strong></summary>

<br>

For Kreflux-powered features, see the [Terms of Service](https://kreflux.com/terms), [Acceptable Use Policy](https://kreflux.com/acceptable-use), and [Privacy Policy](https://kreflux.com/privacy). These apply to the Kreflux services they cover, not to all parts of the project.

The first adapter was trained on one Apple M1 Max laptop. Longer runs could use [Runpod B300 or A100 GPUs](https://www.runpod.io/gpu-models), [Google Colab A100 or G4 runtimes](https://colab.research.google.com/notebooks/relnotes.ipynb), or Kreflux infrastructure, subject to access and availability. None has been selected.

</details>

<br>

**© 2026 WCTD 2026 Hackathon Team 01. All rights reserved.**

No copying or reuse of the team's original Kreationale code, designs, or materials without prior permission, except as permitted by law. Third-party materials remain subject to their own licenses.
