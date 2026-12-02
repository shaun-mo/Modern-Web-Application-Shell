/**
 * The application shell: one entry point.
 *
 * Copy the whole `src/shell/` folder into another project, import its
 * stylesheet once (`src/shell/styles/shell.css`) and import everything else
 * from this file. Nothing in the folder imports from outside it, except npm
 * packages. See docs/using-the-shell.md.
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
  ShellCrumb,
  ShellDotTone,
  ShellEmptyAction,
  ShellFrame,
  ShellFrameRule,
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

/**
 * Everything an application describes about itself, kept in one file
 * (`src/shell.config.tsx` in this starter). The router parts (`pathname`,
 * `Link`, `navigate`) are passed by the app frame at render time.
 */
export type ShellConfig = Omit<
  import("./components/shell").ShellProps,
  "pathname" | "location" | "Link" | "navigate" | "children"
>
