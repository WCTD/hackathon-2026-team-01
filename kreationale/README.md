# Kreationale

The tutor, its engine and its tests. The overview, measured results and status are in the [repository README](../README.md).

## Run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Check

| Command | Purpose |
| :-- | :-- |
| `pnpm test` | 36 tests across the engine and the cloud route |
| `pnpm typecheck` | TypeScript check |
| `pnpm lint` | ESLint |
| `pnpm build` | Production build |
| `pnpm guard:eval` | Runs the KreGuard evaluation and rewrites `src/data/guard-report.json` |
| `pnpm data:build` | Rebuilds `data/`. Same seed, same files. |
| `pnpm guard:cli <file>` | Scores model drafts with KreGuard |

## Layout

| Path | Contents |
| :-- | :-- |
| `src/core/` | Problems, hints, sealing, KreGuard, the router and the tutor loop |
| `src/ui/` | React interface |
| `src/assets/` | Rendered artwork |
| `netlify/functions/tutor.ts` | Cloud route. Drafts with `kreflux-preview` and screens with KreGuard before anything is returned. |
| `scripts/` | Dataset builder, guard evaluation and scoring CLI |
| `data/` | Generated training and evaluation sets, with a manifest of row counts and hashes |
| `tests/` | Engine and cloud route tests |

## Status

The hint ladder, sealed keys, KreGuard and the difficulty router are built and tested. The cloud route is built and stays off until `KREFLUX_API_KEY` is configured on the server. The LoRA is not trained and the in-browser model is not verified.

## References

- [Hackathon](https://www.we-connect-the-dots.org/hack-a-thon-ages-13-18)
- [Kreationale](https://kreflux.com/kreationale) and [proof of concept](https://kreflux.com/poc)
- [Kreflux documentation](https://kreflux.com/docs)
- [LFM3-1.7B](https://huggingface.co/LiquidAI/LFM3-1.7B)
