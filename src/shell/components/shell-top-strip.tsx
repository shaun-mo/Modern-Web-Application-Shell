"use client"

import * as React from "react"

import { Dropdown, Label } from "@heroui/react"
import { AppLayout } from "@heroui-pro/react/app-layout"
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Menu,
  Moon,
  Plus,
  Sun,
  X,
} from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "../lib/cn"
import type { RenderLink } from "../lib/render-link"
import { ICON_BUTTON, ShellComingLater, TOUCH_ROW, useMounted } from "./shell-context"

/**
 * The 36px strip above the content, on the ground:
 *
 *   [menu]  < >  clock | tab tab tab  +          [theme] [Ask Assistant]
 *
 * Back and Forward walk the visit's history; the clock opens the recent
 * pages. Tabs are the pages opened in this application during the visit.
 * On a phone the strip is 52px high and the tabs are hidden.
 */

type ShellStripTab = {
  id: string
  href: string
  label: string
  icon: React.ReactNode
  active: boolean
  /** Shows a dot where the close X sits; the text is read out. */
  unread?: string
}

type ShellStripRecent = { href: string; label: string; icon: React.ReactNode }

type ShellTopStripProps = {
  Link: RenderLink
  tabs: ShellStripTab[]
  canBack: boolean
  canForward: boolean
  onBack: () => void
  onForward: () => void
  onCloseTab: (id: string) => void
  onNewTab: () => void
  recent: ShellStripRecent[]
  onRecent: (href: string) => void
  assistant: {
    label: string
    icon: React.ReactNode
    open: boolean
    onToggle: () => void
  } | null
  /** The assistant button, so closing the panel returns focus to it. */
  assistantButtonRef?: React.Ref<HTMLButtonElement>
  /**
   * A locked shell (a public page): the recent-pages clock and the new-tab
   * "+" are switched off and show `reason`; tabs have no close button.
   * Back and Forward stay switched off through `canBack` / `canForward`.
   * Off by default.
   */
  locked?: { reason: string }
}

/** Light or dark. One button: it shows the mode a press will switch to. */
function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme()
  // The stored theme is unknown on the server, so the icon waits for mount.
  const mounted = useMounted()
  const dark = mounted && resolvedTheme === "dark"

  return (
    <button
      type="button"
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className={ICON_BUTTON}
    >
      {dark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </button>
  )
}

function HistoryMenu({
  recent,
  onRecent,
}: {
  recent: ShellStripRecent[]
  onRecent: (href: string) => void
}) {
  return (
    <Dropdown>
      <Dropdown.Trigger aria-label="Recent pages" className={ICON_BUTTON}>
        <Clock aria-hidden />
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom start" className="w-[240px]">
        <Dropdown.Menu
          aria-label="Recent pages"
          disabledKeys={recent.length === 0 ? ["none"] : []}
          onAction={(key) => {
            if (key !== "none") onRecent(String(key))
          }}
        >
          {recent.length === 0 ? (
            <Dropdown.Item id="none" textValue="No other pages yet" className={TOUCH_ROW}>
              <Label>No other pages yet</Label>
            </Dropdown.Item>
          ) : (
            recent.map((item) => (
              <Dropdown.Item
                key={item.href}
                id={item.href}
                textValue={item.label}
                className={TOUCH_ROW}
              >
                <span aria-hidden className="text-muted [&_svg]:size-4">
                  {item.icon}
                </span>
                <Label>{item.label}</Label>
              </Dropdown.Item>
            ))
          )}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

function Tab({
  tab,
  Link,
  onClose,
  closable = true,
}: {
  tab: ShellStripTab
  Link: RenderLink
  onClose: () => void
  /** Off in a locked shell: the one tab cannot be closed. */
  closable?: boolean
}) {
  const ref = React.useRef<HTMLLIElement>(null)
  React.useEffect(() => {
    if (tab.active) ref.current?.scrollIntoView({ inline: "nearest", block: "nearest" })
  }, [tab.active])

  return (
    <li
      ref={ref}
      className={cn(
        "group relative flex h-[30px] w-[185px] min-w-[110px] shrink items-center rounded-lg transition-[background-color,box-shadow,color] duration-200 ease-out",
        tab.active
          ? "bg-surface shadow-surface text-foreground"
          : "text-muted hover:bg-default/60 hover:text-foreground",
      )}
    >
      <Link
        href={tab.href}
        title={tab.label}
        aria-current={tab.active ? "page" : undefined}
        className="flex h-full min-w-0 flex-1 items-center gap-[7px] rounded-lg pr-7 pl-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus [&_svg]:size-3.5 [&_svg]:shrink-0"
      >
        <span aria-hidden className="flex">
          {tab.icon}
        </span>
        <span className="min-w-0 flex-1 truncate">{tab.label}</span>
        {tab.unread ? <span className="sr-only">{tab.unread}</span> : null}
      </Link>
      {tab.unread ? (
        <span
          aria-hidden
          className="bg-accent pointer-events-none absolute right-[13px] size-1.5 rounded-full group-focus-within:opacity-0 group-hover:opacity-0"
        />
      ) : null}
      {closable ? (
        <button
          type="button"
          aria-label={"Close " + tab.label}
          onClick={onClose}
          className={cn(
            "text-muted hover:text-foreground hover:bg-default absolute right-2 flex size-4 items-center justify-center rounded-[4px] outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-focus after:absolute after:-inset-1 after:content-[''] [&_svg]:size-3",
            tab.active && !tab.unread
              ? "opacity-100"
              : "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100",
          )}
        >
          <X aria-hidden />
        </button>
      ) : null}
    </li>
  )
}

function ShellTopStrip({
  Link,
  tabs,
  canBack,
  canForward,
  onBack,
  onForward,
  onCloseTab,
  onNewTab,
  recent,
  onRecent,
  assistant,
  assistantButtonRef,
  locked,
}: ShellTopStripProps) {
  return (
    <div className="flex h-10 min-w-0 items-center gap-0.5 pr-5 pl-1.5 max-md:h-[52px] max-md:gap-1 max-md:px-2">
      <AppLayout.MenuToggle
        aria-label="Open menu"
        // Phone only. Pro hides it with `display: none`, but the utility
        // classes here win over Pro's component layer, so say it again.
        className={cn(ICON_BUTTON, "m-0 md:hidden")}
      >
        <Menu aria-hidden />
      </AppLayout.MenuToggle>
      <button
        type="button"
        aria-label="Back"
        aria-disabled={!canBack || undefined}
        onClick={canBack ? onBack : undefined}
        className={ICON_BUTTON}
      >
        <ArrowLeft aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Forward"
        aria-disabled={!canForward || undefined}
        onClick={canForward ? onForward : undefined}
        // 24px buttons with a 22px pitch (design spec): -4px against the
        // strip's 2px gap.
        className={cn(ICON_BUTTON, "md:-ml-1")}
      >
        <ArrowRight aria-hidden />
      </button>
      <span className="md:ml-2">
        {locked ? (
          <ShellComingLater
            label="Recent pages"
            reason={locked.reason}
            className={ICON_BUTTON}
          >
            <Clock aria-hidden />
          </ShellComingLater>
        ) : (
          <HistoryMenu recent={recent} onRecent={onRecent} />
        )}
      </span>
      <span aria-hidden className="bg-border mx-2.5 h-4 w-px shrink-0 max-md:hidden" />
      <ul
        aria-label="Open pages"
        className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto py-1 [scrollbar-width:none] max-md:hidden [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.id}
            tab={tab}
            Link={Link}
            onClose={() => onCloseTab(tab.id)}
            closable={!locked}
          />
        ))}
        <li className="flex shrink-0">
          {locked ? (
            <ShellComingLater
              label="New tab"
              reason={locked.reason}
              className={ICON_BUTTON}
            >
              <Plus aria-hidden />
            </ShellComingLater>
          ) : (
            <button
              type="button"
              aria-label="New tab"
              onClick={onNewTab}
              className={ICON_BUTTON}
            >
              <Plus aria-hidden />
            </button>
          )}
        </li>
      </ul>
      <span className="flex-1 md:hidden" />
      <div className="flex shrink-0 items-center gap-1 pl-2 max-md:pl-0">
        {/* The theme switch sits immediately left of the assistant button. */}
        <ThemeSwitch />
        {assistant ? (
          <button
            ref={assistantButtonRef}
            type="button"
            aria-label={assistant.label}
            aria-expanded={assistant.open}
            onClick={assistant.onToggle}
            className={cn(
              "text-foreground flex h-[30px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus [&_svg]:size-3.5",
              assistant.open ? "bg-default" : "bg-surface shadow-surface hover:bg-default/60",
              "max-md:size-11 max-md:justify-center max-md:px-0",
            )}
          >
            <span aria-hidden className="flex">
              {assistant.icon}
            </span>
            <span className="max-md:hidden">{assistant.label}</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}

export { ShellTopStrip }
export type { ShellStripRecent, ShellStripTab, ShellTopStripProps }
