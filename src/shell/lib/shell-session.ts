import { pathOf, type ShellPage } from "./shell-nav"

/**
 * The tabs, the Back/Forward history and the recent pages of the shared
 * `Shell`, as pure functions over one plain value.
 *
 * The value lives in the browser's `sessionStorage` (one per browser tab), so
 * it survives a reload but not a closed browser tab, and it never reaches a
 * server. Every function returns a new value and never throws.
 */

export type ShellTab = {
  /** The page path. One tab per path. */
  id: string
  /** Path plus search, as the page was last left, so filters come back. */
  href: string
  /** The nav row the page belongs to; icons are looked up from it. */
  navHref: string | null
  label: string
}

export type ShellRecent = {
  href: string
  label: string
  /** The nav row the page belongs to, for its icon (a detail page keeps its list row's icon). */
  navHref?: string | null
}

export type ShellDirection = "back" | "forward"

export type ShellSession = {
  v: 1
  tabs: ShellTab[]
  activeId: string
  history: {
    /** Page paths, oldest first. */
    entries: string[]
    index: number
    /** Set by the Back and Forward buttons until the address changes. */
    pending?: ShellDirection | null
  }
  /** Newest first, one per path. */
  recent: ShellRecent[]
}

export const HISTORY_LIMIT = 50
export const RECENT_LIMIT = 10

export function emptySession(): ShellSession {
  return {
    v: 1,
    tabs: [],
    activeId: "",
    history: { entries: [], index: -1, pending: null },
    recent: [],
  }
}

function isString(value: unknown): value is string {
  return typeof value === "string"
}

/** Reads a stored value. Anything unexpected starts a fresh session. */
export function parseSession(raw: string | null | undefined): ShellSession {
  if (!raw) return emptySession()
  try {
    const value = JSON.parse(raw) as Partial<ShellSession> | null
    if (!value || value.v !== 1) return emptySession()
    const tabs = Array.isArray(value.tabs)
      ? value.tabs.filter(
          (tab): tab is ShellTab =>
            !!tab && isString(tab.id) && isString(tab.href) && isString(tab.label),
        )
      : []
    const entries = Array.isArray(value.history?.entries)
      ? value.history.entries.filter(isString)
      : []
    const rawIndex = value.history?.index
    const index =
      typeof rawIndex === "number" && rawIndex >= 0 && rawIndex < entries.length
        ? rawIndex
        : entries.length - 1
    const recent = Array.isArray(value.recent)
      ? value.recent.filter(
          (item): item is ShellRecent =>
            !!item && isString(item.href) && isString(item.label),
        )
      : []
    return {
      v: 1,
      tabs: tabs.map((tab) => ({ ...tab, navHref: tab.navHref ?? null })),
      activeId: isString(value.activeId) ? value.activeId : "",
      history: { entries, index, pending: null },
      recent: recent.slice(0, RECENT_LIMIT),
    }
  } catch {
    return emptySession()
  }
}

export function serializeSession(session: ShellSession): string {
  return JSON.stringify(session)
}

/**
 * How the address changed. Only the browser's `popstate` event (its own
 * Back and Forward buttons, or `history.back()` from the shell's buttons)
 * moves through the history. Every other change is a new page, even when
 * it goes to the page that was just left (a tab or a History entry): the
 * address alone cannot tell the two apart.
 */
export type ShellMove = "push" | "pop"

function moveHistory(
  history: ShellSession["history"],
  location: string,
  move: ShellMove,
): ShellSession["history"] {
  const { entries, index, pending } = history
  if (entries.length === 0) {
    return { entries: [location], index: 0, pending: null }
  }
  // A reload or a `router.replace` on the same page.
  if (entries[index] === location) {
    return pending ? { entries, index, pending: null } : history
  }
  if (move === "pop") {
    const before = entries[index - 1]
    const after = entries[index + 1]
    // The shell's own buttons say which way; the browser's do not, so the
    // nearer neighbor wins, Back first.
    if (pending === "forward" && after === location) {
      return { entries, index: index + 1, pending: null }
    }
    if (before === location) {
      return { entries, index: index - 1, pending: null }
    }
    if (after === location) {
      return { entries, index: index + 1, pending: null }
    }
    // A jump of more than one step (a long press on Back): find the
    // nearest matching entry.
    const back = index > 0 ? entries.lastIndexOf(location, index - 1) : -1
    const forward = entries.indexOf(location, index + 1)
    if (back !== -1 || forward !== -1) {
      const target =
        back === -1
          ? forward
          : forward === -1
            ? back
            : index - back <= forward - index
              ? back
              : forward
      return { entries, index: target, pending: null }
    }
  }
  // A new page: forget the forward entries, then add it.
  const next = [...entries.slice(0, index + 1), location]
  const trimmed = next.slice(Math.max(0, next.length - HISTORY_LIMIT))
  return { entries: trimmed, index: trimmed.length - 1, pending: null }
}

/** Makes the page's tab active, adding one if the page has none. */
export function openTab(
  session: ShellSession,
  location: string,
  page: ShellPage,
  href: string = location,
): ShellSession {
  const id = pathOf(location)
  if (session.tabs.some((tab) => tab.id === id)) {
    return session.activeId === id ? session : { ...session, activeId: id }
  }
  return {
    ...session,
    tabs: [
      ...session.tabs,
      { id, href, navHref: page.navHref, label: page.label },
    ],
    activeId: id,
  }
}

function pushRecent(
  recent: ShellRecent[],
  location: string,
  page: ShellPage,
): ShellRecent[] {
  const id = pathOf(location)
  const first = recent[0]
  if (
    first &&
    pathOf(first.href) === id &&
    first.label === page.label &&
    (first.navHref ?? null) === page.navHref
  ) {
    return recent
  }
  return [
    { href: location, label: page.label, navHref: page.navHref },
    ...recent.filter((item) => pathOf(item.href) !== id),
  ].slice(0, RECENT_LIMIT)
}

/**
 * Everything that follows from arriving at a page. `move` is "pop" only
 * when the browser fired `popstate`; anything else is a new page.
 */
export function applyLocation(
  session: ShellSession,
  location: string,
  page: ShellPage,
  move: ShellMove = "push",
): ShellSession {
  const path = pathOf(location)
  const history = moveHistory(session.history, path, move)
  const withTab = openTab(session, path, page)
  const recent = pushRecent(session.recent, path, page)
  if (
    history === session.history &&
    withTab === session &&
    recent === session.recent
  ) {
    return session
  }
  return { ...withTab, history, recent }
}

/** Saves where the active page was left (path plus search). */
export function rememberHref(session: ShellSession, href: string): ShellSession {
  const id = pathOf(href)
  const index = session.tabs.findIndex(
    (tab) => tab.id === session.activeId && tab.id === id,
  )
  if (index === -1 || session.tabs[index]!.href === href) return session
  const tabs = session.tabs.slice()
  tabs[index] = { ...tabs[index]!, href }
  return { ...session, tabs }
}

/**
 * Closes a tab. Closing the active tab shows its left neighbor, or the
 * right one if it was first. Closing the last tab opens the home page.
 */
export function closeTab(
  session: ShellSession,
  id: string,
  home: ShellTab,
): { session: ShellSession; goTo: ShellTab | null } {
  const index = session.tabs.findIndex((tab) => tab.id === id)
  if (index === -1) return { session, goTo: null }
  const tabs = session.tabs.filter((tab) => tab.id !== id)
  if (id !== session.activeId) {
    return { session: { ...session, tabs }, goTo: null }
  }
  if (tabs.length === 0) {
    return {
      session: { ...session, tabs: [home], activeId: home.id },
      goTo: home,
    }
  }
  const next = index > 0 ? tabs[index - 1]! : tabs[0]!
  return { session: { ...session, tabs, activeId: next.id }, goTo: next }
}

/** The "+" button: the home tab, made active or added at the end. */
export function newHomeTab(
  session: ShellSession,
  home: ShellTab,
): { session: ShellSession; goTo: ShellTab } {
  const existing = session.tabs.find((tab) => tab.id === home.id)
  if (existing) {
    return { session: { ...session, activeId: existing.id }, goTo: existing }
  }
  return {
    session: { ...session, tabs: [...session.tabs, home], activeId: home.id },
    goTo: home,
  }
}

export function canBack(session: ShellSession | null): boolean {
  return !!session && session.history.index > 0
}

export function canForward(session: ShellSession | null): boolean {
  return (
    !!session && session.history.index < session.history.entries.length - 1
  )
}

export function markPending(
  session: ShellSession,
  direction: ShellDirection,
): ShellSession {
  return { ...session, history: { ...session.history, pending: direction } }
}
