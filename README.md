# Curiosity signature: public explainer site

Interactive, bilingual (ES/EN) explainer for the fMRI curiosity study in the parent repository. Astro 7 + Svelte 5, built with pnpm. It states no result that is not in the study's claims ledger (`pnpm claims` checks this).

## Commands
| Command | What it does |
|---|---|
| `pnpm install` | Install dependencies |
| `pnpm dev` | Dev server (builds design tokens first) |
| `pnpm build` | Tokens, claims check, production build to `dist/` |
| `pnpm check` | Astro type check |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm e2e` | End-to-end and accessibility tests (Playwright + axe) |
| `pnpm lhci` / `pnpm lhci:mobile` | Lighthouse, desktop / mobile |

## Layout
| Path | Holds |
|---|---|
| `src/` | Pages, components, i18n messages, styles |
| `public/` | Fonts and the 3D brain mesh |
| `scripts/` | Token build, claims check, brain mesh generation |
| `tests/` | Unit and e2e tests |

## Not in the repository
- Audio (`assets/audio/`): the licence of each track is not yet documented, so no audio is published.
- `docs/internal/`: working notes in Spanish.

## Licence
Code: MIT (`LICENSE`). Fonts: Open Sauce One, SIL OFL.

## Deploy (Vercel)
Import the repository: Vercel detects Astro, no settings needed (`vercel.json` adds headers, Node 24.x comes from `engines`). To pin the pnpm version, set `ENABLE_EXPERIMENTAL_COREPACK=1`.

The repository builds on its own: `src/styles/tokens.generated.css` is versioned and the claims check is skipped when the parent study repository is absent, so run `pnpm build` locally (inside the study repository) before pushing.

`/profundiza/` is not published (unfinished): rename `src/pages/_profundiza` and `src/pages/en/_profundiza` back to restore it.
