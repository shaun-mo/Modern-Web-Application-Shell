"use client"

import * as React from "react"

import { AppLayout } from "@heroui-pro/react/app-layout"
import { useSidebar } from "@heroui-pro/react/sidebar"
import { File, Settings, SunMoon } from "lucide-react"

import type { RenderLink } from "../lib/render-link"
import {
  defaultHome,
  describePage,
  findItemByHref,
  frameFor,
  frameRules,
  isSettingsPath,
  pathOf,
  type ShellAssistant,
  type ShellFrame,
  type ShellFrameRule,
  type ShellLock,
  type ShellNavGroup,
  type ShellSwitcher,
  type ShellUser,
} from "../lib/shell-nav"
import {
  applyLocation,
  canBack,
  canForward,
  closeTab,
  markPending,
  newHomeTab,
  rememberHref,
  type ShellTab,
} from "../lib/shell-session"
import {
  readShellSession,
  useShellSession,
  writeShellSession,
} from "../hooks/use-shell-session"
import { ThemeProvider } from "./theme-provider"
import { ShellContext } from "./shell-context"
import { ShellSidebar } from "./shell-sidebar"
import { ShellTopStrip } from "./shell-top-strip"
import {
  ShellBare,
  ShellPanel,
  ShellPanelHeader,
} from "./shell-layouts"
import {
  DEFAULT_ASSISTANT,
  ShellAssistantColumn,
  ShellAssistantDrawer,
  ShellAssistantPanel,
} from "./shell-assistant"

/**
 * The application shell, on HeroUI Pro `AppLayout` and `Sidebar`.
 *
 *   +-----------+------------------------------------------------+
 *   | logo  ⌕   | < > clock | tab tab tab +      ◐  Ask Assistant |
 *   | switcher  | +--------------------------------+ +---------+ |
 *   | nav       | | panel (or bare, split, settings)| | assist. | |
 *   |           | |                                 | | (opens) | |
 *   | user  cog | +--------------------------------+ +---------+ |
 *   +-----------+------------------------------------------------+
 *
 * A flat gray ground, white panels, one blue accent, no blur. The page on
 * screen scrolls inside its panel; the shell never scrolls. The design
 * system does not depend on a router: the application passes its `Link`,
 * its `navigate` (router.push) and the current path.
 */

type ShellCommonProps = {
  nav: ShellNavGroup[]
  /** Show the heading of each labeled nav group. On by default. */
  navLabels?: boolean
  /** The path that picks the active nav row (an app may map /viewer/* to /files). */
  pathname: string
  /** The real path, for tabs and history. Defaults to `pathname`. */
  location?: string
  Link: RenderLink
  navigate?: (href: string) => void
  /** Defaults to the first exact nav row, else the first row. */
  home?: string
  /** Turns on Settings mode and the cog. Without it the cog is switched off. */
  settingsHref?: string
  /**
   * Layout per address, checked before each nav item's `frame`. Anything not
   * matched is one panel.
   */
  frames?: ShellFrameRule[]
  /** The home page's layout. Bare by default: its cards sit on the ground. */
  homeFrame?: ShellFrame
  /** The application or organization switcher. Without it, none shows. */
  switcher?: ShellSwitcher
  /** Defaults to the demo assistant ("Ask Assistant"). `false` hides the
   *  button and the panel. */
  assistant?: ShellAssistant | false
  /** Names the stored tabs. Defaults to `appName`. */
  storageKey?: string
  /**
   * The logo at the top left of the sidebar, drawn in currentColor, about
   * 14px tall. Defaults to the app name in small bold text.
   */
  logo?: React.ReactNode
  children: React.ReactNode
}

type ShellAppProps = ShellCommonProps & {
  /** The product or application name: the sidebar's label and the tab
   *  label of an unknown page. */
  appName: string
  user: ShellUser
}

type ShellLockedProps = ShellCommonProps & { locked: ShellLock }

/**
 * An application passes `appName` and `user`. A public or view-only page
 * passes `locked` instead: no user, and every control except its own nav
 * rows, the theme switch and the phone menu is switched off. `locked` is off
 * by default.
 */
type ShellProps =
  | (ShellAppProps & { locked?: undefined })
  | (ShellLockedProps & { appName?: undefined; user?: undefined })

function useWideScreen() {
  return React.useSyncExternalStore(
    (listener) => {
      const query = window.matchMedia("(min-width: 64rem)")
      query.addEventListener("change", listener)
      return () => query.removeEventListener("change", listener)
    },
    () => window.matchMedia("(min-width: 64rem)").matches,
    () => true,
  )
}

function fullLoad(href: string) {
  window.location.assign(href)
}

function ShellRoot({
  appName,
  nav,
  navLabels = true,
  user,
  pathname,
  location: locationProp,
  Link,
  navigate = fullLoad,
  home: homeProp,
  settingsHref,
  frames,
  homeFrame = "bare",
  switcher: switcherProp,
  assistant: assistantProp,
  storageKey: storageKeyProp,
  logo,
  children,
}: ShellAppProps) {
  const location = locationProp ?? pathname
  const home = homeProp ?? defaultHome(nav)
  const storageKey = storageKeyProp ?? appName
  const switcher = React.useMemo<ShellSwitcher>(
    () => switcherProp ?? { label: appName, currentId: "", entries: [] },
    [switcherProp, appName],
  )
  const assistant = assistantProp === false ? null : (assistantProp ?? DEFAULT_ASSISTANT)

  const settingsNav = React.useMemo<ShellNavGroup[]>(
    () =>
      settingsHref
        ? [
            {
              label: "Preferences",
              items: [
                { label: "Appearance", href: settingsHref, icon: <SunMoon /> },
              ],
            },
          ]
        : [],
    [settingsHref],
  )
  const rules = React.useMemo(
    () => frameRules(frames, nav, home, homeFrame),
    [frames, nav, home, homeFrame],
  )
  const mode = frameFor(location, rules, settingsHref)
  const settingsMode = mode === "settings"
  const described = describePage(location, pathname, nav, settingsHref, appName)
  const page = React.useMemo(
    () => ({ label: described.label, navHref: described.navHref }),
    [described.label, described.navHref],
  )

  // Tabs, history and recent pages: read from session storage on the client.
  const session = useShellSession(storageKey)
  // Only the browser's popstate (its Back and Forward, or history.back()
  // from the shell's buttons) walks the history. Any other change of
  // address is a new page, even a tab click back to the page just left.
  const popped = React.useRef(false)
  React.useEffect(() => {
    const onPop = () => {
      popped.current = true
    }
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])
  React.useEffect(() => {
    const move = popped.current ? "pop" : "push"
    popped.current = false
    const current = readShellSession(storageKey)
    writeShellSession(
      storageKey,
      applyLocation(
        current,
        location,
        { label: page.label, navHref: page.navHref },
        move,
      ),
    )
  }, [storageKey, location, page.label, page.navHref])

  const iconFor = React.useCallback(
    (navHref: string | null) => {
      if (settingsHref && navHref === pathOf(settingsHref)) return <Settings />
      return findItemByHref(nav, navHref)?.icon ?? <File />
    },
    [nav, settingsHref],
  )

  const homeTab: ShellTab = React.useMemo(() => {
    const homePage = describePage(home, home, nav, settingsHref, appName)
    return {
      id: pathOf(home),
      href: home,
      navHref: homePage.navHref,
      label: homePage.label,
    }
  }, [home, nav, settingsHref, appName])

  /** Saves the address of the page being left, so its filters come back. */
  const rememberActive = React.useCallback(() => {
    const href = window.location.pathname + window.location.search
    writeShellSession(storageKey, rememberHref(readShellSession(storageKey), href))
  }, [storageKey])

  const go = (direction: "back" | "forward") => {
    rememberActive()
    writeShellSession(
      storageKey,
      markPending(readShellSession(storageKey), direction),
    )
    if (direction === "back") window.history.back()
    else window.history.forward()
  }

  const currentId = pathOf(location)
  const storedTabs = session && session.tabs.length > 0 ? session.tabs : null
  const tabs = (
    storedTabs ?? [
      { id: currentId, href: location, navHref: page.navHref, label: page.label },
    ]
  ).map((tab) => {
    const item = findItemByHref(nav, tab.navHref)
    return {
      id: tab.id,
      href: tab.href,
      label: tab.label,
      icon: iconFor(tab.navHref),
      active: storedTabs ? tab.id === session!.activeId : true,
      unread: item?.dot?.label,
    }
  })

  const recent = (session?.recent ?? [])
    .filter((item) => pathOf(item.href) !== currentId)
    .map((item) => {
      // The stored nav row (a detail page keeps its list row's icon); older
      // stored entries have none, so fall back to the address.
      const navHref =
        item.navHref !== undefined
          ? item.navHref
          : describePage(item.href, item.href, nav, settingsHref, appName).navHref
      return { href: item.href, label: item.label, icon: iconFor(navHref) }
    })

  // The Settings back row: the last page before Settings, else home.
  const settingsBack = React.useMemo(() => {
    if (!session) return home
    const { entries, index } = session.history
    for (let i = Math.min(index, entries.length - 1); i >= 0; i--) {
      const entry = entries[i]!
      if (!isSettingsPath(entry, settingsHref)) return entry
    }
    return home
  }, [session, home, settingsHref])

  // The assistant panel. Never stored: it starts closed after a reload.
  const wide = useWideScreen()
  const [assistantOpen, setAssistantOpen] = React.useState(false)
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)
  const closeAssistant = React.useCallback(() => {
    setAssistantOpen(false)
    buttonRef.current?.focus()
  }, [])
  React.useEffect(() => {
    if (assistantOpen && wide) headingRef.current?.focus({ preventScroll: true })
  }, [assistantOpen, wide])

  const path = pathOf(location)
  const context = React.useMemo(
    () => ({ appName, home, Link, navigate, page, location: path, nav }),
    [appName, home, Link, navigate, page, path, nav],
  )

  let content: React.ReactNode
  if (mode === "panel") {
    content = <ShellPanel header={<ShellPanelHeader />}>{children}</ShellPanel>
  } else if (mode === "bare") {
    content = <ShellBare>{children}</ShellBare>
  } else {
    content = children
  }

  const panel = assistant ? (
    <ShellAssistantPanel
      assistant={assistant}
      Link={Link}
      onClose={closeAssistant}
      headingRef={headingRef}
    />
  ) : null

  return (
    <ShellContext.Provider value={context}>
      <AppLayout
        className="shell-root bg-background"
        scrollMode="content"
        sidebarCollapsible="none"
        sidebarVariant="inset"
        toggleShortcut={false}
        navigate={navigate}
        onClickCapture={rememberActive}
        sidebar={
          <ShellSidebar
            appName={appName}
            nav={nav}
            navLabels={navLabels}
            highlightPath={settingsMode ? location : pathname}
            user={user}
            Link={Link}
            switcher={switcher}
            settingsHref={settingsHref}
            settingsMode={settingsMode}
            settingsNav={settingsNav}
            settingsBack={settingsBack}
            navigate={navigate}
            logo={
              logo ?? (
                <span className="text-[13px] leading-none font-semibold">{appName}</span>
              )
            }
          />
        }
        navbar={
          <ShellTopStrip
            Link={Link}
            tabs={tabs}
            canBack={canBack(session)}
            canForward={canForward(session)}
            onBack={() => go("back")}
            onForward={() => go("forward")}
            onCloseTab={(id) => {
              const result = closeTab(readShellSession(storageKey), id, homeTab)
              writeShellSession(storageKey, result.session)
              if (result.goTo) navigate(result.goTo.href)
            }}
            onNewTab={() => {
              const result = newHomeTab(readShellSession(storageKey), homeTab)
              writeShellSession(storageKey, result.session)
              navigate(result.goTo.href)
            }}
            recent={recent}
            onRecent={(href) => navigate(href)}
            assistant={
              assistant
                ? {
                    label: assistant.buttonLabel,
                    icon: assistant.icon,
                    open: assistantOpen,
                    onToggle: () =>
                      assistantOpen ? closeAssistant() : setAssistantOpen(true),
                  }
                : null
            }
            assistantButtonRef={buttonRef}
          />
        }
      >
        <CloseSheetOnNavigate location={location} />
        <div className="flex h-full min-h-0 pr-5 pb-[18px] pl-1.5 max-md:p-0">
          <div className="h-full min-h-0 min-w-0 flex-1">{content}</div>
          {assistant ? (
            <ShellAssistantColumn
              open={assistantOpen && wide}
              onClose={closeAssistant}
              label={assistant.buttonLabel}
            >
              {panel}
            </ShellAssistantColumn>
          ) : null}
        </div>
        {assistant ? (
          <ShellAssistantDrawer
            open={assistantOpen && !wide}
            onOpenChange={(open) => (open ? setAssistantOpen(true) : closeAssistant())}
            label={assistant.buttonLabel}
          >
            {panel}
          </ShellAssistantDrawer>
        ) : null}
      </AppLayout>
    </ShellContext.Provider>
  )
}

/**
 * Closes the phone sidebar sheet whenever the address changes, so every
 * link or action in it (nav rows, the Settings back row, an action row, the
 * cog, the account menu) closes it, not only Pro's own nav items.
 */
function CloseSheetOnNavigate({ location }: { location: string }) {
  const { isMobileOpen, setMobileOpen } = useSidebar()
  const last = React.useRef(location)
  React.useEffect(() => {
    if (last.current === location) return
    last.current = location
    if (isMobileOpen) setMobileOpen(false)
  }, [location, isMobileOpen, setMobileOpen])
  return null
}

/**
 * The locked shell of a public page. It shares the sidebar, the strip and
 * the layout parts with `ShellRoot`, but it holds no session (no tabs,
 * history or recent pages in storage), shows one tab, has no assistant, and
 * names no other application or person.
 */
function LockedShellRoot({
  locked,
  nav,
  navLabels = true,
  pathname,
  location: locationProp,
  Link,
  navigate = fullLoad,
  home: homeProp,
  frames,
  homeFrame = "panel",
  switcher: switcherProp,
  logo,
  children,
}: ShellLockedProps) {
  const appName = locked.appName
  const location = locationProp ?? pathname
  const home = homeProp ?? defaultHome(nav)
  const rules = React.useMemo(
    () => frameRules(frames, nav, home, homeFrame),
    [frames, nav, home, homeFrame],
  )
  const mode = frameFor(location, rules, undefined)
  const described = describePage(location, pathname, nav, undefined, appName)
  const page = React.useMemo(
    () => ({ label: described.label, navHref: described.navHref }),
    [described.label, described.navHref],
  )
  const path = pathOf(location)
  const context = React.useMemo(
    () => ({ appName, home, Link, navigate, page, location: path, nav }),
    [appName, home, Link, navigate, page, path, nav],
  )
  // No list behind the switcher: the locked switcher names only this page.
  // Only the label of a passed switcher is used (the row's accessible name).
  const switcherLabel = switcherProp?.label ?? appName
  const switcher = React.useMemo<ShellSwitcher>(
    () => ({ label: switcherLabel, currentId: "", entries: [] }),
    [switcherLabel],
  )
  const homeItem = findItemByHref(nav, pathOf(home))
  const tabs = [
    {
      id: pathOf(home),
      href: home,
      label: appName,
      icon: homeItem?.icon ?? <File />,
      active: path === pathOf(home),
    },
  ]

  let content: React.ReactNode
  if (mode === "bare") content = <ShellBare>{children}</ShellBare>
  else if (mode === "custom") content = children
  else content = <ShellPanel header={<ShellPanelHeader />}>{children}</ShellPanel>

  return (
    <ShellContext.Provider value={context}>
      <AppLayout
        className="shell-root bg-background"
        scrollMode="content"
        sidebarCollapsible="none"
        sidebarVariant="inset"
        toggleShortcut={false}
        navigate={navigate}
        sidebar={
          <ShellSidebar
            appName={appName}
            nav={nav}
            navLabels={navLabels}
            highlightPath={pathname}
            user={{ name: locked.guest.name, email: "", initials: locked.guest.initials }}
            Link={Link}
            switcher={switcher}
            settingsMode={false}
            settingsNav={[]}
            settingsBack={home}
            navigate={navigate}
            logo={
              logo ?? (
                <span className="text-[13px] leading-none font-semibold">{appName}</span>
              )
            }
            locked={locked}
          />
        }
        navbar={
          <ShellTopStrip
            Link={Link}
            tabs={tabs}
            canBack={false}
            canForward={false}
            onBack={() => {}}
            onForward={() => {}}
            onCloseTab={() => {}}
            onNewTab={() => {}}
            recent={[]}
            onRecent={() => {}}
            assistant={null}
            locked={{ reason: locked.reason }}
          />
        }
      >
        <CloseSheetOnNavigate location={location} />
        <div className="flex h-full min-h-0 pr-5 pb-[18px] pl-1.5 max-md:p-0">
          <div className="h-full min-h-0 min-w-0 flex-1">{content}</div>
        </div>
      </AppLayout>
    </ShellContext.Provider>
  )
}

/** Light is the default; the device's dark setting is ignored. */
function Shell(props: ShellProps) {
  if (props.locked) {
    // A public page: the same light default, and no "d" hotkey.
    return (
      <ThemeProvider defaultTheme="light" enableSystem={false} hotkey={false}>
        <LockedShellRoot {...props} />
      </ThemeProvider>
    )
  }
  return (
    <ThemeProvider defaultTheme="light" enableSystem={false}>
      <ShellRoot {...props} />
    </ThemeProvider>
  )
}

export { Shell }
export type { ShellProps }
export {
  BreadcrumbLine,
  ShellBare,
  ShellEmptyDetail,
  ShellEmptyState,
  ShellPanel,
  ShellPanelHeader,
  ShellSettingsGroup,
  ShellSettingsLayout,
  ShellSplit,
} from "./shell-layouts"
export type { ShellCrumb, ShellEmptyAction } from "./shell-layouts"
export { ShellMark } from "./shell-mark"
export { useShell } from "./shell-context"
export type {
  ShellAssistant,
  ShellAssistantDemo,
  ShellAssistantDemoModel,
  ShellDotTone,
  ShellFrame,
  ShellFrameRule,
  ShellLock,
  ShellMode,
  ShellNavAction,
  ShellNavGroup,
  ShellNavItem,
  ShellSwitcher,
  ShellSwitcherEntry,
  ShellUser,
} from "../lib/shell-nav"
