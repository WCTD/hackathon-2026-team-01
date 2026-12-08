# Kreationale

The tutor, its engine, Math Playground and their tests. The overview, measured results and status are in the [repository README](../README.md).

## Run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Check

| Command | Purpose |
| :-- | :-- |
| `pnpm test` | Engine, model identity, routing, adapter integrity, cloud route, model report and Math Playground checks |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm build` | Production build |
| `pnpm guard:eval` | Runs the KreGuard evaluation and rewrites `src/data/guard-report.json` |
| `pnpm data:build` | Rebuilds `data/`. Same seed, same files. |
| `pnpm guard:cli <file>` | Scores model drafts with KreGuard |
| `pnpm model:report` | Scores what both models wrote and rewrites `src/data/model-report.json` |

## Layout

| Path | Contents |
| :-- | :-- |
| `src/core/` | Problems, hints, sealing, KreGuard, the router and the tutor loop |
| `src/playground/` | Seals each Math Playground question, builds its step list and mounts the tutor panel inside it |
| `playground/`, `public/playground/` | Math Playground: the page, the app and the curriculum. Served at `/playground/`. |
| `src/ui/` | React interface |
| `src/assets/` | Rendered artwork |
| `netlify/functions/tutor.ts` | Cloud route. Drafts with `kreflux-preview` and screens with KreGuard before anything is returned. |
| `scripts/` | Dataset builder, guard evaluation, scoring CLI and model report |
| `data/` | Generated training and evaluation sets, with a manifest of row counts and hashes, and the drafts both models wrote |
| `tests/` | Engine, cloud route, model report and Math Playground tests |
| `training/` | LoRA training, draft generation and the trained adapter. See [training](training/README.md). |

## Status

The hint ladder, sealed keys, KreGuard and the difficulty router are built and tested. The cloud route is built and stays off until `KREFLUX_API_KEY` is configured on the server. The LoRA is trained and measured in [training](training/README.md). The device tutor loads a verified GGUF export of the trained adapter at scale 1. Automatic precision selection, cached weights and the optional guarded hosted route are described in [Live inference](training/README.md#live-inference). Math Playground loads the same adapter the same way, from the tutor panel in any practice problem. The panel opens under every practice problem, lesson warm-up and daily challenge question with a step list that KreGuard screens line by line.

## References

- [Hackathon](https://www.we-connect-the-dots.org/hack-a-thon-ages-13-18)
- [Kreationale](https://kreflux.com/kreationale) and [live site](https://yellow-water-02ee2300f.4.azurestaticapps.net/)
- [Kreflux documentation](https://kreflux.com/docs)
- [LFM3-1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B)
