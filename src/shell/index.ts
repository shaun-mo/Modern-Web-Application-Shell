/**
 * The application shell: one entry point.
 *
 * This folder is also the package `@shaun-mo/shell` (see `package.json`
 * here). An app installs the package, or copies the whole folder, imports the
 * stylesheet once (`styles/shell.css`) and imports everything else from this
 * file. Nothing in the folder imports from outside it, except npm packages.
 * See docs/using-the-shell.md.
 */

// The shell and its layout parts.
export {
  BreadcrumbLine,
  Shell,
  ShellBare,
  ShellEmptyDetail,
  ShellEmptyState,
  ShellMark,
  ShellPanel,
  ShellPanelHeader,
  ShellSettingsGroup,
  ShellSettingsLayout,
  ShellSplit,
  useShell,
} from "./components/shell"
export type {
  ShellAssistant,
  ShellAssistantDemo,
  ShellAssistantDemoModel,
  ShellCrumb,
  ShellDotTone,
  ShellEmptyAction,
  ShellFrame,
  ShellFrameRule,
  ShellLock,
  ShellMode,
  ShellNavAction,
  ShellNavGroup,
  ShellNavItem,
  ShellProps,
  ShellSwitcher,
  ShellSwitcherEntry,
  ShellUser,
} from "./components/shell"
export { DEFAULT_ASSISTANT } from "./components/shell-assistant"
export { ShellSettingsScreen } from "./components/shell-settings"
export { ShellComingLater, COMING_LATER } from "./components/shell-context"
// For an app's own page header that fills the panel's header row.
export { usePanelSlots } from "./components/shell-layouts"
export { TapTooltip } from "./components/tap-tooltip"

// Page parts.
export { PageHeader } from "./components/page-header"
export {
  HomeGrid,
  ListCard,
  ListRow,
  Page,
  SectionPlaceholder,
  StatusPill,
} from "./components/page-parts"
export type { Tone } from "./components/page-parts"

// Data parts.
export { ActionButton, DataGrid } from "./components/data-grid"
export type {
  DataGridColumn,
  DataGridCrud,
  DataGridField,
  DataGridProps,
  DataGridSort,
  DataGridView,
} from "./components/data-grid"
export { ContextMenuArea } from "./components/context-menu"
export type { ContextMenuItem } from "./components/context-menu"
export { ShellFileTree } from "./components/file-tree"
export type { ShellFile } from "./components/file-tree"
export { BarChart, BarList, ChartCard, LineChart, StatTile } from "./components/charts"
export type { Datum, LegendEntry } from "./components/charts"

// Helpers.
export { ThemeProvider } from "./components/theme-provider"
export { cn } from "./lib/cn"
export type { RenderLink } from "./lib/render-link"
export { pathOf } from "./lib/shell-nav"

/** `Omit` that keeps each member of a union apart. */
type OmitEach<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

/**
 * Everything an application describes about itself, kept in one file
 * (`src/shell.config.tsx` in this starter). The router parts (`pathname`,
 * `Link`, `navigate`) are passed by the app frame at render time.
 */
export type ShellConfig = OmitEach<
  import("./components/shell").ShellProps,
  "pathname" | "location" | "Link" | "navigate" | "children"
>
