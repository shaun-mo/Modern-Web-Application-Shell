# Using the shell

How to configure the shell, add pages in each layout mode, and connect real data and a real assistant. The rules behind these steps are in [DESIGN.md](../DESIGN.md).

Import everything from the shell's single entry point:

```tsx
import { Shell, Page, PageHeader, DataGrid, ShellSplit } from "@/shell"
```

`@/shell` maps to `src/shell/index.ts`. If you copy the folder into a project without that path alias, import from the folder's relative path instead.

A project that installs the package imports the same names from `@shaun-mo/shell`, and the stylesheet from `@shaun-mo/shell/shell.css`. See [src/shell/README.md](../src/shell/README.md).

## 1. How the pieces fit

```
src/app/layout.tsx          imports globals.css (which imports src/shell/styles/shell.css)
  └─ AppFrame               src/components/app-frame.tsx ("use client")
       └─ <Shell {...shellConfig} pathname Link navigate>
            └─ the page     src/app/<route>/page.tsx
```

- `src/shell.config.tsx` describes the app (name, logo, switcher, nav, user, assistant, home, settings).
- `AppFrame` adds the router parts: Next.js `Link`, `router.push` as `navigate`, and `usePathname()`.
- The shell does not depend on a router. With React Router or another router, pass that router's link component, its navigate function and the current path.

## 2. `Shell` props

| Prop | Type | Default | What it does |
|---|---|---|---|
| `appName` | `string` | required | The product name: the sidebar's label, the default logo text, the tab label of an unknown page and the default `storageKey`. |
| `nav` | `ShellNavGroup[]` | required | The sidebar navigation. See section 3. |
| `navLabels` | `boolean` | `true` | Shows the heading of each labeled group. |
| `user` | `ShellUser` | required | `{ name, email, initials }` for the user block. |
| `pathname` | `string` | required | The path that picks the active nav row. Map detail addresses to their list row here if they live outside it (for example `/viewer/7` to `/files`). |
| `location` | `string` | `pathname` | The real path, for tabs and history, when it differs from `pathname`. |
| `Link` | `RenderLink` | required | Your router's link component. It must pass all anchor props through. |
| `navigate` | `(href) => void` | full page load | Your router's push function. |
| `home` | `string` | first `exact` row, else the first row | The home page: the "+" tab, the last-tab fallback, the empty state's primary button. |
| `homeFrame` | `ShellFrame` | `"bare"` | The home page's layout. |
| `frames` | `ShellFrameRule[]` | none | Layout rules by address, checked before each nav row's `frame`: `{ match: "/inbox", frame: "custom" }`. Add `exact: true` to match one path only. |
| `settingsHref` | `string` | none | Turns on the settings cog, the account menu's Settings item and Settings mode for this path and below. Without it the cog shows switched off. |
| `switcher` | `ShellSwitcher` | none | The app or organization switcher. Without it, no switcher shows. |
| `assistant` | `ShellAssistant \| false` | the demo assistant | The assistant button and panel. `false` hides both. See section 7. |
| `logo` | `ReactNode` | `appName` as text | The logo at the top left, drawn in `currentColor`, about 14px tall. |
| `storageKey` | `string` | `appName` | Names the stored tabs (`sessionStorage` key `app-shell.v1:<key>`). Give each app on one domain its own key. |

`ShellConfig` (exported) is `ShellProps` without the router parts and `children`, the type of `shellConfig`.

### A locked shell (a public or view-only page)

Pass `locked` in place of `appName` and `user`. The page shows the shell, but every control except its own nav rows, the theme switch and the phone menu is switched off and shows `reason`. There is no switcher list, no user menu, no assistant, one tab, no `d` hotkey, and nothing is stored. `homeFrame` defaults to `"panel"`.

```tsx
<Shell
  locked={{
    appName: "Listings",
    mark: { color: "#eab308", icon: Globe },
    reason: "Sign in to use this.",
    guest: { name: "Guest", detail: "View only", initials: "G" },
  }}
  nav={NAV}
  pathname={pathname}
  Link={Link}
>
  {children}
</Shell>
```

A locked shell switches controls off on screen. It is not access control: a page that holds private data still checks sign-in on the server.

## 3. Navigation config

```tsx
nav: [
  {
    // A group without a label: no heading.
    items: [
      { label: "Home", href: "/", icon: <House />, exact: true },
      {
        label: "Inbox",
        href: "/inbox",
        icon: <Inbox />,
        count: 3,                                   // right-aligned count
        dot: { tone: "accent", label: "Unread" },   // status dot; label is read out
        frame: "custom",                            // list + detail page
      },
    ],
    // A row under the group that runs an action.
    action: { label: "New project", icon: <Plus />, href: "/projects/new" },
  },
  {
    label: "Insight",                               // muted group heading
    items: [{ label: "Analytics", href: "/analytics", icon: <ChartLine />, frame: "bare" }],
  },
]
```

- **Active row:** the longest `href` that matches the path wins, so `/inbox/thread/4` highlights Inbox. `exact: true` matches only that path (use it for home).
- **`frame`:** none for one panel, `"bare"` for cards on the ground, `"custom"` when the page lays out its own containers.
- **Dot tones:** `accent`, `success`, `warning`, `danger`.
- **Action row:** `href` (a link), `onAction` (a button), or `disabledReason` (shown switched off with a tooltip, for example `COMING_LATER`).
- **Switcher:**

```tsx
switcher: {
  label: "Workspaces",
  currentId: "acme",
  entries: [
    { id: "acme", name: "Acme", description: "Main workspace", color: "#2563eb", icon: Building2, href: "/" },
  ],
}
```

`icon` is a component (`Building2`), not an element. `color` is the square mark's fill.

## 4. Add a page in each mode

Each mode starts the same way: add a route in `src/app/` and a row to `nav`.

### Panel (default): a document, a board, a form

```tsx
// src/app/notes/page.tsx
import { PageHeader } from "@/shell"

export default function NotesPage() {
  return (
    <div className="p-5">
      <PageHeader title="Notes" actions={<button className="button button--primary button--sm">New note</button>} />
      ...content...
    </div>
  )
}
```

`PageHeader` does not draw inside a panel: it fills the panel's one header row (title left, actions right). The panel body scrolls.

### Table: a `DataGrid` page (panel mode)

A table page is the default panel mode. The title is in the panel header; the grid sits in the centered page column (max width 1080px) with its toolbar directly above the table, and Pro `DataGrid` keeps its default look.

```tsx
// src/app/customers/page.tsx (server component)
import { Page, PageHeader } from "@/shell"
import { CustomersGrid } from "@/components/customers-grid"

export default function CustomersPage() {
  return (
    <Page table>
      <PageHeader title="Customers" />
      <CustomersGrid />
    </Page>
  )
}
```

`<Page table>` keeps the column width and takes the full panel height, so the grid runs to the bottom and scrolls inside itself. The grid itself is a client component; see section 8 and `src/components/customers-grid.tsx`.

### Bare: cards on the ground (home, dashboards, analytics)

Set `frame: "bare"` on the nav row (home is bare by default).

```tsx
import { ChartCard, BarChart, Page, PageHeader, StatTile } from "@/shell"

export default function AnalyticsPage() {
  return (
    <Page>
      <PageHeader title="Analytics" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Signups" value="820" change="+18% vs last year" />
      </div>
      <ChartCard title="Signups">
        <BarChart data={[{ label: "Jan", value: 42 }]} label="Signups per month" />
      </ChartCard>
    </Page>
  )
}
```

Here `PageHeader` draws its own title, because there is no panel. Use `ListCard` and `ListRow` for list cards, `HomeGrid` for a main column with a 288px side column. `StatTile`'s `good` says whether the change is good news; the sign of `change` gives the arrow.

### List + detail: mail, tickets, contacts

Set `frame: "custom"` on the nav row, then compose `ShellSplit`, two `ShellPanel`s and their headers. Keep the open item in the address (`?m=2`) with `router.replace(..., { scroll: false })`, so a reload or a shared link shows the same item.

```tsx
<ShellSplit
  showDetail={!!selected}
  list={
    <ShellPanel header={<ShellPanelHeader title="Inbox" inset="list" />}>...rows...</ShellPanel>
  }
  detail={
    selected ? (
      <ShellPanel
        header={
          <ShellPanelHeader
            crumbs={[{ label: "Inbox", href: "/inbox" }, { label: selected.from }]}
            onBack={() => open(null)}                          // Back button below 1024px
            position={{ index, total, onPrev, onNext }}        // "2 / 5" with up and down
            actions={...}
          />
        }
      >...</ShellPanel>
    ) : (
      <ShellPanel>
        <ShellEmptyDetail title="Select a message" description="..." primary={...} secondary={...} />
      </ShellPanel>
    )
  }
/>
```

A page that uses `useSearchParams` needs a `<Suspense>` boundary in its route file (see `src/app/inbox/page.tsx`). The list shows a title only; only the detail shows crumbs. Full example: `src/components/inbox-split.tsx`.

### Settings

Set `settingsHref` and add the route. The shared screen holds Appearance (light or dark):

```tsx
import { ShellSettingsScreen } from "@/shell"
export default function SettingsPage() { return <ShellSettingsScreen /> }
```

For more settings, build pages from `ShellSettingsLayout` (a title and a centered column) and `ShellSettingsGroup` (a titled white card of rows). Every path below `settingsHref` is in Settings mode. To add rows to the Settings nav, extend `settingsNav` in `src/shell/components/shell.tsx`.

### Empty section

```tsx
import { SectionPlaceholder } from "@/shell"
export default function ReportsPage() { return <SectionPlaceholder title="Reports" icon={<FileChartColumn />} /> }
```

Or place `ShellEmptyState` anywhere: `primary` and `secondary` default to Home and the next nav section; pass `{ label, href }` to change them or `null` to leave one out.

## 5. Tabs and history behavior

- Arriving at a page opens its tab (one per path) or makes it active, adds it to the history and to the recent pages. Unknown pages are labeled with `appName`.
- The value lives in `sessionStorage` under `app-shell.v1:<storageKey>`: it survives a reload, not a closed browser tab, and never reaches a server. If storage fails, it lives in memory for the visit.
- The tab label and icon come from the nav row (`describePage`); a page under a row (`/inbox/4`) takes that row's label and icon.
- A tab remembers its last search: when you leave a page, its address with `?query` is saved, so filters come back.
- Back, Forward and History: only `popstate` moves through the history. The shell's Back and Forward buttons call `history.back()` / `history.forward()` and mark the direction; the browser's own buttons work too. A click on a tab, a nav row or a History entry is a new page.
- The logic is pure and unit tested: `src/shell/lib/shell-session.ts` and `shell-nav.ts`.

## 6. Layout parts reference

| Part | Use |
|---|---|
| `ShellPanel` | One white container. `header` (a `ShellPanelHeader`), `scroll` (false if the child manages its own scrolling). |
| `ShellPanelHeader` | The 46px header row: `title` or `crumbs`, `position`, `actions`, `onBack`, `inset` (`"list"` or `"detail"`). With no title and no crumbs it shows the nav row's label, or a crumb back to the row on a page below it. |
| `ShellBare` | The bare scrolling column (the shell uses it for bare mode). |
| `ShellSplit` | List (320px) and detail, 7px apart; one at a time below 1024px. |
| `ShellEmptyState`, `ShellEmptyDetail` | The full-size dashed empty state. |
| `ShellSettingsLayout`, `ShellSettingsGroup` | Settings column and grouped card. |
| `BreadcrumbLine` | The breadcrumb alone. |
| `useShell()` | The shell's context: `appName`, `home`, `Link`, `navigate`, `page`, `location`, `nav`. |
| `ShellComingLater` | A switched-off button that says why. |
| `TapTooltip` | A small button that shows a note on hover, focus and tap: a marker in a table cell. |
| `Page`, `PageHeader`, `HomeGrid`, `ListCard`, `ListRow`, `StatusPill`, `SectionPlaceholder` | Page parts. |
| `StatTile`, `ChartCard`, `BarChart`, `LineChart`, `BarList` | Analytics parts. |
| `DataGrid`, `ActionButton`, `ContextMenuArea` | Data parts. |
| `ShellFileTree` | Folder tree. |

## 7. Plug in a real assistant

The default assistant (`DEFAULT_ASSISTANT`) is a scripted demo: no model call, no network request. Replace its parts through the `assistant` prop:

```tsx
assistant: {
  name: "Helper",
  buttonLabel: "Ask Helper",
  icon: <Bot />,                 // the button icon
  body: <MyMessages />,          // replaces the message list (inside the scrolling conversation)
  composer: <MyPromptBox />,     // replaces the prompt box pinned to the bottom
  openHref: "/assistant",        // optional: a full page, linked from the More menu
  openLabel: "Open Helper",
}
```

- `body` renders inside Pro `ChatConversation.Content`, which scrolls and keeps to the panel width. Build it from Pro `ChatMessage` parts so it matches.
- `composer` sits in the pinned footer; Pro `PromptInput` fits.
- Keep the model call on your server (a route handler or server action) and stream the answer to `body`. Never put an API key in client code.
- The panel never stores its open state: it starts closed after a reload.
- Until a real chat exists, `demo` puts your own sample words in the scripted demo: `chats`, `suggestions`, `models`, `reply` and `conversation` (a node built from Pro `ChatMessage` parts). `body` replaces the demo, so `demo` is not used with it.

## 8. Plug real data into the grid and the file tree

### DataGrid

```tsx
<DataGrid<Customer>
  label="Customers"                         // screen reader name
  noun="customers"                          // footer and messages
  rows={rows}                               // your data
  getRowId={(row) => row.id}
  columns={COLUMNS}                         // see below
  searchText={(row) => row.name + " " + row.email}   // omit to hide search
  defaultSort={{ column: "name", direction: "ascending" }}
  crud={CRUD}                               // turns on New, Edit, Delete
  onRowsChange={(next) => save(next)}       // called after create, edit, delete
  rowActions={(row) => [{ id: "open", label: "Open", onAction: () => router.push("/customers/" + row.id) }]}
  toolbar={...}                             // extra controls before the action buttons
  emptyState="No customers yet."
/>
```

Column fields: `id`, `header`, `cell(row)`, `sortValue(row)` (return `null`, not `""`, for empty values so they sort last), `filterValue(row)` (adds the column to the Filter menu), `defaultHidden`, `width` (a percent), `align: "end"` for numbers, `isRowHeader` (one per grid).

- The grid keeps its own copy of `rows`, so create, edit and delete show at once. A new `rows` value replaces the copy.
- Saving: in `onRowsChange`, compare with the previous rows and call your API, or handle each change in your own form and pass fresh `rows`.
- Loading and errors: render your loading state or error state in place of the grid while the data loads or fails; the grid shows only its empty and no-match states.
- The grid pages on the client (`pageSize`, default 25). For very large data, page and filter on your server and pass one page of `rows`.
- `view`: the screen owns search and sort (for example in the page address, so a reload or a shared link shows the same list). Pass `{ search, onSearchChange, sort, onSortChange, clear? }` and rows that are already searched, filtered and sorted. The grid then draws them in the order given and returns to page 1 when `rows` changes.
- `filterBar`: a second toolbar row under the search row, for the screen's own filter controls.
- `onRowAction(row)`: runs on Enter on a focused row, never on a mouse press or a tap. A control inside a cell cannot be reached with Tab or the arrow keys, so give a row that holds a link an `onRowAction`, and put the link in the row menu too.

### File tree

`ShellFileTree` takes `ShellFile` items:

```ts
type ShellFile = {
  id: string
  name: string
  kind: "folder" | "file"
  size?: number          // bytes
  modified?: string      // ISO date
  modifiedBy?: string
  webUrl?: string        // a file with a webUrl opens it
  children?: ShellFile[]
}
```

The shape follows a common cloud-drive item (Microsoft Graph `driveItem`), so a storage API's folder listing maps onto it with little code. Fetch the listing on your server, map it to `ShellFile[]`, and pass it as `items`. Top-level folders start open.

## 9. Styling notes

- Use token classes (`bg-surface`, `text-muted`, `border-border`) so light and dark both work.
- In a server component, use HeroUI's class names (`button button--primary button--sm`, `chip chip--soft`); HeroUI's interactive components need `"use client"`.
- Below 640px give every control you add `max-sm:min-h-11` (and `max-sm:min-w-11` for icon buttons).
- Add app-only CSS to `src/app/globals.css` after the shell import.
- `styles/shell.css` loads Tailwind, the HeroUI theme, the HeroUI Pro stylesheet and the shell's rules. An app that already loads the first three in its own stylesheet imports `styles/shell-rules.css` alone, after them, and adds a Tailwind `@source` line for the shell's folder.
