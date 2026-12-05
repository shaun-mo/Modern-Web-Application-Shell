# CLAUDE.md

Rules for coding agents working in this repository. `AGENTS.md` holds the same rules for other agents. Keep the two in step.

## Read first

- `DESIGN.md`: the shell anatomy, the layout modes and every shell rule. Read it before any UI work.
- `docs/using-the-shell.md`: props reference and how to add a page in each mode.
- `README.md`: install, run, and how to copy the shell.

## Stack and commands

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, HeroUI v3 and HeroUI Pro, bun.

| Task | Command |
|---|---|
| Install (needs `HEROUI_AUTH_TOKEN` in the environment) | `bun install` |
| Dev server, port 3010 | `bun run dev` |
| Type check | `bun run typecheck` |
| Lint | `bun run lint` |
| Unit tests | `bun run test` |
| Build | `bun run build` |

Run the type check, lint and tests before you say a change is done. Use `bun`, never `npm` or `yarn`, to add packages.

## Where things live

- `src/shell/`: the shell. It imports only npm packages, never files outside itself, so it can be copied. Import it through `src/shell/index.ts` (`@/shell`).
- `src/shell/package.json`: the same folder is the package `@shaun-mo/shell` (GitHub Packages, private). It ships TypeScript source; test files stay out. `src/shell/README.md` is the package page.
- `src/shell.config.tsx`: the app's name, logo, switcher, nav, user, assistant, home and settings.
- `src/app/`: routes. `src/components/`: app parts. `src/data/demo.ts`: invented demo data.

## Rules

- Follow every rule in `DESIGN.md`: the shell never scrolls; one header per container; breadcrumb only in a detail opened from a list; a table page is a panel with the grid in the centered column; card pages are bare; no subtitles; no "sample data" labels; full-size dashed empty states; no blur or glass; opaque backdrops; Pro CSS in `layer(components)`; 44px touch targets on phones; history moves only on `popstate`; every scrolling container is `relative`.
- Use the shell's parts (`DataGrid`, `ContextMenuArea`, `ShellEmptyState`, ...). Extend them in `src/shell/`; never build a second one.
- Use HeroUI token classes; no hard-coded colors outside the switcher config.
- US spelling in code, copy and docs (color, license, organize).
- Keep the assistant free of model calls and network requests until a real one is plugged in through its `body` and `composer`. Model calls run on the server.

## Never

- Never copy HeroUI Pro source code or Pro documentation text into this repository. Use Pro only through imports.
- Never copy another product's code, CSS, images, logo, name or text. Match a reference's layout and behavior with original code.
- Never commit a secret: no tokens, no `.env` files with values, no `.npmrc` or `bunfig.toml` with auth. `HEROUI_AUTH_TOKEN` is read from the environment only. Never print it.
- Never add analytics, tracking or an outside service without the owner's approval.
- Never push or change repository settings unless the owner asks.
- Never publish the package unless the owner asks. Before a publish, raise `version` in `src/shell/package.json` (a change that breaks an app's code raises the first number), run the type check, lint and tests, and run `bun pm pack --dry-run` in `src/shell/` to read the file list. Publish with `bun publish --registry https://npm.pkg.github.com` and pass the token through the environment (`NPM_CONFIG_TOKEN`) for that one command: `bun publish` does not read `publishConfig.registry`, and without the flag it sends the token to the public npm registry.
- Never add a package to `src/shell/` imports without adding it to `peerDependencies` in `src/shell/package.json`.
