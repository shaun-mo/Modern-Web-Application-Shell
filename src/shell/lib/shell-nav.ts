import type { ComponentType, ReactNode } from "react"

/**
 * The data side of the shared `Shell`: what an application passes in, and
 * the pure rules that turn an address into an active row, a tab label and a
 * layout mode. Nothing here touches the browser, so it is unit tested.
 */

export type ShellDotTone = "accent" | "success" | "warning" | "danger"

export type ShellNavItem = {
  label: string
  href: string
  /** A line icon, as an element: `<Inbox />`. A row may have none. */
  icon?: ReactNode
  /** A count shown at the right of the row. */
  count?: number
  /** Match the path exactly. Use it for the home row. */
  exact?: boolean
  /** A small status dot before the count. `label` is read by screen readers. */
  dot?: { tone: ShellDotTone; label: string }
  /**
   * The layout of this section's pages. Leave it out for one panel (a
   * table, a document, a board). "bare" for cards on the ground
   * (dashboards, analytics); "custom" when the page lays out its own
   * containers (list + detail).
   */
  frame?: Exclude<ShellFrame, "panel">
}

/** A row under a nav group that runs an action ("New list"). */
export type ShellNavAction = {
  label: string
  icon?: ReactNode
  href?: string
  onAction?: () => void
  /** Shown switched off, with this reason ("Coming in a later release"). */
  disabledReason?: string
}

export type ShellNavGroup = {
  label?: string
  items: ShellNavItem[]
  action?: ShellNavAction
}

export type ShellUser = { name: string; email: string; initials: string }

export type ShellSwitcherEntry = {
  id: string
  name: string
  description?: string
  /** The color of the square mark. Data, not theme. */
  color: string
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  href: string
}

/** The application or organization switcher at the top of the sidebar. */
export type ShellSwitcher = {
  label: string
  currentId: string
  entries: ShellSwitcherEntry[]
}

/**
 * A locked shell: a public or view-only page that shows the shell but
 * reaches nothing else. Every control except the page's own nav rows, the
 * theme switch and the phone menu is switched off and shows `reason`. There
 * is no switcher list, no user, no assistant, and nothing is stored.
 */
export type ShellLock = {
  /** The name in the switcher, the nav landmark and the tab: "Listings". */
  appName: string
  /** The square mark. `color` is any CSS color, e.g. "var(--accent)". */
  mark: { color: string; icon: ShellSwitcherEntry["icon"] }
  /** The tooltip text on every switched-off control. */
  reason: string
  /** The account block: "Guest" over "View only", avatar "G". */
  guest: { name: string; detail: string; initials: string }
}

export type ShellFrame = "panel" | "bare" | "custom"

export type ShellFrameRule = {
  match: string
  exact?: boolean
  frame: Exclude<ShellFrame, "panel">
}

/** What the content area renders for an address. */
export type ShellMode = ShellFrame | "settings"

/** A model in the demo prompt box's model list. */
export type ShellAssistantDemoModel = {
  id: string
  name: string
  shortName?: string
  provider: string
  description?: string
  /** 1 to 5. */
  intelligence?: number
  /** 1 to 5. */
  speed?: number
}

/**
 * The sample content of the scripted demo, so a product shows its own words
 * until a real chat replaces the demo. Every part is optional.
 */
export type ShellAssistantDemo = {
  /** The recent chats: the header menu and the history list. */
  chats?: { id: string; title: string; preview: string; age: string }[]
  /** The cards of a new chat. `description` is the text that is sent. */
  suggestions?: { title: string; description: string }[]
  /** The models in the prompt box. The first one is selected. */
  models?: ShellAssistantDemoModel[]
  /** The scripted answer to any typed message. */
  reply?: string
  /** The sample conversation shown for a recent chat. */
  conversation?: ReactNode
}

export type ShellAssistant = {
  /** The assistant's name: "Assistant". Used in the panel's labels. */
  name: string
  /** The top strip button: "Ask Assistant". */
  buttonLabel: string
  /** A line icon, as an element: `<Sparkles />`. Also the answer avatar. */
  icon: ReactNode
  /** Replaces the scripted demo conversation (the message list). */
  body?: ReactNode
  /** Replaces the demo prompt box pinned to the bottom of the panel. */
  composer?: ReactNode
  /**
   * A full assistant page or app. When set, the panel's More menu and the
   * demo replies link to it.
   */
  openHref?: string
  /** The text of that link. Defaults to "Open assistant". */
  openLabel?: string
  /** Sample content for the scripted demo. Not used with `body`. */
  demo?: ShellAssistantDemo
}

/** A page as the tabs and the History menu name it. */
export type ShellPage = {
  label: string
  /** The nav row (or Settings) the page belongs to; null for an unknown page. */
  navHref: string | null
}

/** The path part of an address: no search, no hash. */
export function pathOf(href: string): string {
  const cut = href.search(/[?#]/)
  return cut === -1 ? href : href.slice(0, cut)
}

function matchesPath(path: string, base: string, exact?: boolean): boolean {
  if (exact) return path === base
  if (base === "/") return path === "/"
  return path === base || path.startsWith(base + "/")
}

export function isActive(item: ShellNavItem, pathname: string): boolean {
  return matchesPath(pathname, item.href, item.exact)
}

/** The row for an address. The longest match wins, so a nested row beats
 *  its parent. */
export function findActiveItem(
  nav: ShellNavGroup[],
  pathname: string,
): ShellNavItem | undefined {
  let best: ShellNavItem | undefined
  for (const group of nav) {
    for (const item of group.items) {
      if (!isActive(item, pathname)) continue
      if (!best || item.href.length > best.href.length) best = item
    }
  }
  return best
}

export function isSettingsPath(
  location: string,
  settingsHref: string | undefined,
): boolean {
  if (!settingsHref) return false
  return matchesPath(pathOf(location), pathOf(settingsHref))
}

/**
 * The tab label of a page and the row it belongs to.
 *
 * `highlightPath` is the path the application uses for the active row (an
 * app may map a detail address such as `/viewer/7` to its list row
 * `/files`); `location` is the real address.
 */
export function describePage(
  location: string,
  highlightPath: string,
  nav: ShellNavGroup[],
  settingsHref: string | undefined,
  appName: string,
): ShellPage {
  if (isSettingsPath(location, settingsHref)) {
    return { label: "Settings", navHref: pathOf(settingsHref!) }
  }
  const item = findActiveItem(nav, pathOf(highlightPath))
  if (item) return { label: item.label, navHref: item.href }
  return { label: appName, navHref: null }
}

/** The nav row whose `href` is exactly this one. */
export function findItemByHref(
  nav: ShellNavGroup[],
  href: string | null,
): ShellNavItem | undefined {
  if (href == null) return undefined
  for (const group of nav) {
    for (const item of group.items) if (item.href === href) return item
  }
  return undefined
}

/** Settings first, then the application's rules in order, then a panel. */
export function frameFor(
  location: string,
  frames: ShellFrameRule[] | undefined,
  settingsHref: string | undefined,
): ShellMode {
  const path = pathOf(location)
  if (isSettingsPath(path, settingsHref)) return "settings"
  for (const rule of frames ?? []) {
    if (matchesPath(path, rule.match, rule.exact)) return rule.frame
  }
  return "panel"
}

/**
 * The frame rules in force: the application's own rules first, then each nav
 * item's `frame`, then the home page (bare by default: its cards sit on the
 * ground).
 */
export function frameRules(
  frames: ShellFrameRule[] | undefined,
  nav: ShellNavGroup[],
  home: string,
  homeFrame: ShellFrame,
): ShellFrameRule[] {
  const fromNav = nav
    .flatMap((group) => group.items)
    .filter((item) => item.frame)
    .map((item) => ({ match: item.href, exact: item.exact, frame: item.frame! }))
  const fromHome: ShellFrameRule[] =
    homeFrame === "panel"
      ? []
      : [{ match: pathOf(home), exact: true, frame: homeFrame }]
  return [...(frames ?? []), ...fromNav, ...fromHome]
}

/** The home page: the first exact row, else the first row, else `/`. */
export function defaultHome(nav: ShellNavGroup[]): string {
  const items = nav.flatMap((group) => group.items)
  return (items.find((item) => item.exact) ?? items[0])?.href ?? "/"
}
