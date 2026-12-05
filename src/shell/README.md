# @shaun-mo/shell

A reusable web application shell on HeroUI v3 and HeroUI Pro: a sidebar, a top strip with history and tabs, content containers on a flat gray ground, and an assistant panel.

The package ships TypeScript source. The app that installs it compiles it.

## Requirements

- React 19, Tailwind CSS 4 with `@tailwindcss/postcss`.
- `@heroui/react`, `@heroui/styles`, `lucide-react`, `next-themes` and `tailwind-merge` in the app.
- Your own HeroUI Pro license: `@heroui-pro/react` in the app, with `HEROUI_AUTH_TOKEN` set at install time. This package holds no HeroUI Pro code.

## Install

The package lives on GitHub Packages. Point the `@shaun-mo` scope at that registry, with a token that can read packages in the environment. Do not commit a token.

```toml
# bunfig.toml
[install.scopes]
"@shaun-mo" = { url = "https://npm.pkg.github.com", token = "$GITHUB_PACKAGES_TOKEN" }
```

```bash
bun add @shaun-mo/shell
```

## Use

1. Compile the package with the app. In Next.js:

   ```ts
   // next.config.ts
   const nextConfig = { transpilePackages: ["@shaun-mo/shell"] }
   ```

2. Import the stylesheet once, from the app's one stylesheet, and no other theme:

   ```css
   @import "@shaun-mo/shell/shell.css";
   ```

   An app that already loads Tailwind, `@heroui/styles` and the HeroUI Pro stylesheet imports `@shaun-mo/shell/shell-rules.css` instead, and adds `@source` for `node_modules/@shaun-mo/shell`.

3. Wrap every page in the shell:

   ```tsx
   "use client"
   import Link from "next/link"
   import { usePathname, useRouter } from "next/navigation"
   import { Shell } from "@shaun-mo/shell"

   export function AppFrame({ children }: { children: React.ReactNode }) {
     const router = useRouter()
     return (
       <Shell
         appName="Acme"
         user={{ name: "Ada Park", email: "ada@example.com", initials: "AP" }}
         nav={NAV}
         pathname={usePathname()}
         Link={Link}
         navigate={router.push}
       >
         {children}
       </Shell>
     )
   }
   ```

The props reference, the layout modes and the design rules are in the repository: `docs/using-the-shell.md` and `DESIGN.md`.

## Versions

The version number follows semantic versioning. A change that breaks an app's code raises the first number. Update with `bun update @shaun-mo/shell`.
