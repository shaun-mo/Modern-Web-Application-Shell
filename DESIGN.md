# DESIGN.md: the application shell

The design rulebook for every screen in this project. Read it before any UI work. The code in `src/shell/` is the source of truth; this file names it and explains how to use it. When they disagree, fix this file.

How to use each part in code (props, steps, examples): [docs/using-the-shell.md](docs/using-the-shell.md).

## The system

- **Library:** HeroUI v3 (`@heroui/react`) and HeroUI Pro (`@heroui-pro/react`), through imports only.
- **Theme:** the HeroUI default theme with no color changes. The default blue is the one accent.
- **Font:** Geist (sans and mono) from the root layout with `next/font`, exposed as `--font-sans` and `--font-mono`.
- **Icons:** `lucide-react`, line icons.
- **Light and dark:** both supported. Use tokens so both work. Light is the default; the device's setting is ignored, and the person switches with the shell's own switch (top strip, Settings > Appearance, or the `d` key).

## Tokens

Use HeroUI token classes. Never hard-code a hex color, a one-off font size or a one-off shadow.

- Surfaces: `bg-background` (the gray ground), `bg-surface` (white containers), `bg-default` (hover and selected rows)
- Text: `text-foreground`, `text-muted`
- Lines: `border-border`, `divide-border`
- Accent: `bg-accent`, `text-accent`
- Status: `success`, `warning`, `danger` through `StatusPill`. Every pill is a soft chip; the neutral tone is soft gray.
- Focus: `focus-visible:ring-2 focus-visible:ring-focus`
- Cards: the `app-card` class (white, 1px hairline, 16px radius).

Allowed literal colors, because they are data and not theme: the switcher entries' square mark colors in `src/shell.config.tsx`.

## Shell anatomy

```
+-------------+-------------------------------------------------------------+
| logo     ⌕  | ☰ ← → 🕘 | tab  tab  tab  +              ◐ [Ask Assistant] |  40px strip
| [■ Acme ⇅]  | +---------------------------------------+ +---------------+ |
|             | | Title                       [actions] | | Chat     + … × | |  46px header
| ⌂ Home      | |---------------------------------------| |---------------| |
| ✉ Inbox  •3 | |                                       | | messages      | |
| ...         | |  container body (the only scroller)   | | (scrolls)     | |
| Group       | |                                       | |---------------| |
| ▤ Row       | |                                       | | composer      | |
| + New list  | +---------------------------------------+ +---------------+ |
| (A) Name  ⚙ |                                                             |
|     email   |                                                             |
+-------------+-------------------------------------------------------------+
```

The frame sizes keep the reference layout's ratio to the 13px text: the sidebar is about 17.7 times the text size, a nav row about 2.4 times. Change them together, never one alone.

| Part | Size and behavior |
|---|---|
| Sidebar | 230px wide, on the gray ground (Pro `Sidebar`, inset), 15px side padding. Header row 40px: logo at the left (14px tall, `currentColor`, its left edge on the switcher's left border), search icon at the right. |
| Switcher | 34px high, white pill, 10px radius: square mark (18px, flat color, white icon), name 13/600, up-down chevrons. Menu 264px with a 24px mark, name and a description per entry. |
| Nav rows | 31px high, 2px apart, 8px radius. Icon 15px at 10px from the left, label 13/500, count 11px muted at the right, optional 6px status dot. Active row `bg-default`. |
| Group heading | 11/500 muted, sentence case. |
| Action row | A ghost row under a group ("New list"); may be switched off with a reason. |
| User block | 44px: avatar 24px, name 13/500 over email 11.5px, settings cog at the right. |
| Top strip | 40px on the ground, icon buttons 26px: menu (phone only), Back, Forward, History (clock), a divider, tabs, "+", then the theme switch, then the assistant button. |
| Tabs | 30px high, 185px wide (shrink to 110px), 8px radius; icon, label, close X. Active tab is a white pill. An unread dot sits where the X is until hover. |
| Containers | White, 12px radius, 1px hairline from `--foreground` at 5%. 7px gaps between containers. The content area has 6px left, 20px right and 18px bottom padding on the ground. |
| Container header | One 46px row with a bottom border. |
| Assistant panel | 380px from 1280px up, 326px from 1024 to 1279px, sliding open in 460ms; a drawer from the right below 1024px. |
| Phone (below 768px) | Strip 52px, tabs hidden, the sidebar is a sheet from the menu button, containers lose their radius and lift. |

## Layout modes

The shell picks a layout per address: `frames` rules first, then each nav row's `frame`, then `homeFrame` for home; anything else is a panel. `settingsHref` turns on Settings mode.

| Mode | How to get it | Use it for |
|---|---|---|
| **Panel** (default) | nothing | One table, one document, one calendar, one board, one form. |
| **Bare** | `frame: "bare"` on the nav row; home is bare by default | Home, dashboards, analytics: each card is its own white container on the ground. |
| **List + detail** | `frame: "custom"` and `ShellSplit` in the page | Mail, tickets, contacts, agendas: a 320px list column beside a detail container. |
| **Settings** | `settingsHref` | Settings screens: the sidebar swaps to a "< Settings" back row and the Settings nav; content is a centered 585px column of grouped cards. |
| **Assistant** | the `assistant` prop | The chat panel at the right, beside any mode. |
| **Locked** | the `locked` prop | A public or view-only page: the same shell with search, the switcher, the account block, the cog, History and "+" switched off, one tab, no assistant, nothing stored. |

## Shell rules

These rules live in the shared parts, so a page that uses them follows the rules without extra code.

### Scroll

- **The shell never scrolls**, in either direction, at any width. `html` and `body` are clipped to the window (`shell.css`).
- Only a container's own body scrolls: a panel body, the bare page column, the sidebar list, the assistant's message list, the table body.
- **Every scrolling container is `relative`,** so absolutely positioned children (screen-reader text, hidden chart tables) stay inside it and cannot stretch the page.

### Headers

- **One header per container.** A container has one 46px header row, never two.
- A primary container (a page, a list column) shows a small title (13px, semibold) on the left and its actions on the right. **No breadcrumb, no subtitle.**
- A page's `PageHeader` does not draw a second header inside a panel: its title fills the panel header and its actions move to the right of that row.
- **Breadcrumb only in a detail opened from a list** (or a parent page). The breadcrumb replaces the title, and every parent crumb is a working link back. A top-level page never shows a breadcrumb. A detail may add a position counter ("2 / 5" with up and down).
- **No subtitles.** No page, card, chart card or Settings screen shows a subtitle or description line. Titles only. Chart legends stay.

### Tables

- **A table page is the default panel mode.** One white panel; the title sits in the panel's single header row (through `PageHeader`); the grid sits in the centered page column (`<Page table>`, max width 1080px) with the grid's toolbar directly above the table.
- Use the shell's `DataGrid` for every table. Its core is Pro `DataGrid` in its **default look** (default variant), with no restyling beyond what behavior needs.
- Order inside the column: the toolbar (search, sort, filter, columns, then delete, edit, new at the right), the table, then the paging. The grid fills the column's height and only the table body scrolls, under a sticky header. Every row stays on one line.
- A click on a row selects it. The header checkbox selects all rows when none are selected and clears the selection when any are.
- A right click on a row opens the shell's menu: the screen's own `rowActions` first, then Select, Edit and Delete. Elsewhere the browser's menu shows.
- Filters and search on a list screen may live in the page address: pass the grid a `view`, and put the filter controls in `filterBar`.
- A control inside a grid cell cannot be reached with Tab or the arrow keys. Put its action in the row menu too, and give a row that holds a link an `onRowAction` (Enter on the row).
- `emptyState` is what an empty table shows ("No customers yet."). When search matches nothing, the table says "No {noun} match." with a "Clear search" button.

### Cards and analytics

- **Card pages are bare on the ground.** Each card is its own white container. No extra container behind a group of cards.
- Each stat is its own card (`StatTile`, Pro KPI). Each chart is its own card (`ChartCard`, Pro Widget) with a title and a legend. One series per chart in the accent color. Every chart carries a hidden data table for screen readers.

### Empty states

- An empty page or an empty detail **fills its container** (full height and width) with `ShellEmptyState`: a **dashed outline**, an icon, a title, one line, and **a primary and a secondary button** that lead somewhere real (by default the app's Home and its next section).

### Content

- **No "sample data" labels on screen.** Demo data is marked in code comments only.
- Copy: US spelling (color, license, organize), short and direct ("New project", not "Click here to create a new project").
- A control that is shown but switched off says why: `ShellComingLater` (a button with `aria-disabled`, a tooltip on hover, focus and tap, and `aria-describedby`), or a menu item with `disabled` and a `description`. A control marked `aria-disabled` runs no handler.
- A note on a marker that is not switched off (a "Changed" dot in a table) uses `TapTooltip`: the same hover, focus and tap behavior.
- A locked shell is a display mode, not access control. A page with private data checks sign-in on the server.

### Surfaces and overlays

- **No blur, no glass.** Nothing uses `backdrop-filter`.
- **Opaque backdrops.** Every `Modal.Backdrop` and `Drawer.Backdrop` sets `variant="opaque"`; the phone sheet uses `backdrop="opaque"`.
- **Pro CSS loads in `layer(components)`** (`@import "@heroui-pro/react/css" layer(components);` after `@heroui/styles`), so a Tailwind class on a Pro part still wins. Never import it unlayered.

### Tabs and history

- One tab per page path inside the app, kept in `sessionStorage` for the browser tab: tabs survive a reload, not a closed browser tab. A tab remembers its last search (filters come back).
- Closing the active tab shows its left neighbor (or the right one if it was first); closing the last opens Home. "+" opens Home.
- **History moves only on `popstate`.** The browser's Back and Forward, and the shell's own Back and Forward buttons (which call `history.back()` and `history.forward()`), walk the history. Every other change of address (a nav row, a tab, a History entry) is a new page, even when it returns to the page just left.
- The History (clock) menu lists up to 10 recent pages; the history keeps 50 entries.

### Phone

- Build phone first. Check at 390px and 1440px. No horizontal page scroll.
- **Touch targets at least 44px** below 640px: rows and buttons get `max-sm:min-h-11` (and `max-sm:min-w-11` for icon buttons); small parts that cannot grow (checkboxes, clear and close crosses) get a 44px invisible hit area from an `after:` pseudo-element.
- The sidebar becomes a sheet from the menu button; any link or action in it closes it. Tabs are hidden. The assistant opens as a full-width drawer.
- A list + detail page shows one container at a time below 1024px, with a Back button in the detail header.

### Keyboard and motion

- Every control is reachable and shows a focus ring. Menus, dialogs, the sheet and the assistant close on Escape; closing the assistant returns focus to its button.
- Motion explains a change (the assistant sliding in, the Settings nav crossfade, tab hover) and respects `prefers-reduced-motion`.

## Do not

- Do not copy HeroUI Pro source code or Pro documentation text into this repository. Use Pro through imports only.
- Do not copy another product's code, CSS, images, logo, name or text. Match a reference's layout, proportions and behavior with your own code.
- Do not build a second shell, table, right-click menu or empty state. Extend the one in `src/shell/`.
- Do not load a second theme stylesheet next to `shell.css`.
- Do not add blur, glass, subtitles, "sample data" labels or a breadcrumb on a top-level page.
