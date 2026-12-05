# Modern Web Application Shell

A starter for web applications that run inside a reusable application shell: a Linear-style layout with a sidebar, a top strip with history and tabs, content containers on a flat gray ground, and an assistant panel on the right.

Start a new project from this repository, install the shell as a package (`@shaun-mo/shell`), or copy the `src/shell/` folder into an existing Next.js project.

## What you get

- **Sidebar:** logo, a workspace or app switcher with colored square marks, navigation rows with counts, status dots, groups and an action row, and a user block (name, email, settings cog).
- **Top strip:** Back, Forward, History (recent pages), tabs with close and "+", a light/dark switch, and the assistant button.
- **Layout modes:** panel, bare (cards on the ground), list + detail, Settings, and the assistant panel. A table page uses the panel mode.
- **Parts:** page header, empty state, data grid (search, sort, filter, columns, select, create, edit, delete, right-click menu, paging), right-click menu, KPI and chart cards, file tree.
- **Behavior:** tabs and history kept per browser tab in `sessionStorage`, phone layout with a sheet and 44px touch targets, light and dark mode with the shell's own switch.
- **Demo routes** with invented data: Home, Inbox (list + detail), Customers (table), Documents (file tree), Reports (empty state), Analytics, Settings.

The assistant is a scripted demo. It makes no model call and no network request. See [docs/using-the-shell.md](docs/using-the-shell.md) to connect a real one.

## Requirements

- [Bun](https://bun.sh) 1.3 or later (the package manager) and Node.js 20 or later.
- **Your own HeroUI Pro license.** The shell uses `@heroui-pro/react` through imports. The package downloads its files during install and needs your token.
  - Set `HEROUI_AUTH_TOKEN` in your environment (and in your CI or hosting provider's build settings) **before** you run `bun install`.
  - No token is stored in this repository. Do not commit one: `.env*`, `.npmrc` and `bunfig.toml` are ignored.

## Install and run

```bash
# 1. Make your HeroUI Pro token available to the install (once per shell session).
export HEROUI_AUTH_TOKEN="<your token>"      # macOS / Linux / Git Bash
# $env:HEROUI_AUTH_TOKEN = "<your token>"    # PowerShell

# 2. Install.
bun install

# 3. Run the dev server on http://localhost:3010.
bun run dev
```

| Task | Command |
|---|---|
| Dev server (port 3010) | `bun run dev` |
| Type check | `bun run typecheck` |
| Lint | `bun run lint` |
| Unit tests (Vitest) | `bun run test` |
| Production build | `bun run build` |

## Make it your product

1. Edit `src/shell.config.tsx`: product name, logo, switcher entries, navigation, user, assistant, home and settings path.
2. Replace `src/components/logo.tsx` and `src/app/icon.svg` with your own marks.
3. Replace the demo pages in `src/app/` and the invented data in `src/data/demo.ts`.
4. Read [DESIGN.md](DESIGN.md) before you build a screen. It holds the shell rules.

## Install the shell as a package

The `src/shell/` folder is also the private package `@shaun-mo/shell` on GitHub Packages. An app that installs it gets each new version of the shell with `bun update @shaun-mo/shell`, with no copied files. The steps are in [src/shell/README.md](src/shell/README.md).

## Copy the shell into another project

The `src/shell/` folder is self-contained: it imports only npm packages, never files outside itself.

1. Copy `src/shell/` into the other project (for example to `src/shell/`).
2. Add the dependencies from this `package.json` (`@heroui/react`, `@heroui/styles`, `@heroui-pro/react`, `lucide-react`, `next-themes`, `tailwind-merge`, and the Pro peers listed there), and `trustedDependencies` for `heroui-pro` and `@heroui-pro/react`. Tailwind CSS 4 with `@tailwindcss/postcss` is required.
3. Import `src/shell/styles/shell.css` once, from the root layout, and no other theme stylesheet.
4. Write an app frame like `src/components/app-frame.tsx` that passes your router's `Link`, `navigate` and the current path, plus a config like `src/shell.config.tsx`.
5. Wrap every page in that frame from the root layout.

The full props reference and the steps for each layout mode are in [docs/using-the-shell.md](docs/using-the-shell.md).

## Layout

```
src/
  shell/                 the shell: copy this folder to reuse it
    index.ts             the single entry point
    components/          Shell, sidebar, top strip, assistant, layouts, grid, charts, ...
    lib/                 pure logic (navigation, tabs and history) with unit tests
    hooks/               the session store hook
    styles/shell.css     the one stylesheet (Tailwind, HeroUI, HeroUI Pro, shell rules)
    package.json         the folder as the package @shaun-mo/shell
  shell.config.tsx       this app's name, logo, switcher, nav, user, assistant
  components/            the app frame, the logo and demo page parts
  data/demo.ts           invented demo data
  app/                   Next.js routes (the demo pages)
docs/using-the-shell.md  props reference and how-to
DESIGN.md                shell anatomy, layout modes and rules
```

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, HeroUI v3 (`@heroui/react` 3.2.8) and HeroUI Pro (`@heroui-pro/react` 1.x), lucide-react icons, next-themes, Vitest.

## License note

The shell code in this repository is original. HeroUI Pro is a commercial package used only through imports; its source is not included here, and each user needs their own license.
