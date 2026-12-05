"use client"

import * as React from "react"

import { Avatar, Button, Description, Dropdown, Label } from "@heroui/react"
import { Sidebar } from "@heroui-pro/react/sidebar"
import {
  Check,
  ChevronLeft,
  ChevronsUpDown,
  LogOut,
  Search,
  Settings,
} from "lucide-react"

import { cn } from "../lib/cn"
import type { RenderLink } from "../lib/render-link"
import {
  findActiveItem,
  type ShellLock,
  type ShellNavAction,
  type ShellNavGroup,
  type ShellSwitcher,
  type ShellUser,
} from "../lib/shell-nav"
import { ShellMark } from "./shell-mark"
import {
  COMING_LATER,
  ICON_BUTTON,
  ShellComingLater,
  TOUCH_ROW,
} from "./shell-context"

/**
 * The left column of the `Shell`, on HeroUI Pro `Sidebar`.
 *
 *   header row (36, in line with the top strip): search
 *   switcher (30): square mark, name, chevrons
 *   nav: groups with muted headings, rows 26 + 2, counts, dots, action rows
 *   user block (40): avatar, name over email, settings cog
 *
 * On a Settings address the nav swaps to a "< Settings" back row and the
 * Settings nav, with a short crossfade.
 */

type ShellSidebarProps = {
  appName: string
  nav: ShellNavGroup[]
  navLabels: boolean
  /** The path used to pick the active row. */
  highlightPath: string
  user: ShellUser
  Link: RenderLink
  switcher: ShellSwitcher
  settingsHref?: string
  settingsMode: boolean
  settingsNav: ShellNavGroup[]
  /** Where the Settings back row goes. */
  settingsBack: string
  navigate: (href: string) => void
  /** The logo at the left of the header row (drawn in currentColor). */
  logo: React.ReactNode
  /**
   * A locked shell (a public page). Search, the switcher, the account block
   * and the cog are switched off and show `locked.reason`. Off by default.
   */
  locked?: ShellLock
}

const DOT_TONE = {
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
} as const

function SwitcherMenu({ switcher }: { switcher: ShellSwitcher }) {
  const current =
    switcher.entries.find((entry) => entry.id === switcher.currentId) ??
    switcher.entries[0]
  if (!current) return null

  return (
    <Dropdown>
      <Dropdown.Trigger
        aria-label={`${switcher.label}. Current: ${current.name}`}
        className={cn(
          "bg-surface shadow-surface flex h-[34px] w-full items-center gap-2 rounded-[10px] px-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-focus",
          TOUCH_ROW,
        )}
      >
        <ShellMark color={current.color} icon={current.icon} />
        <span className="text-foreground min-w-0 flex-1 truncate text-[13px] font-semibold">
          {current.name}
        </span>
        <ChevronsUpDown aria-hidden className="text-muted size-3 shrink-0" />
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom start" className="w-[264px]">
        <Dropdown.Menu aria-label={switcher.label}>
          {switcher.entries.map((entry) => {
            const isCurrent = entry.id === current.id
            return (
              <Dropdown.Item
                key={entry.id}
                id={entry.id}
                href={isCurrent ? undefined : entry.href}
                textValue={isCurrent ? entry.name + ", current" : entry.name}
                className={TOUCH_ROW}
              >
                <ShellMark
                  color={entry.color}
                  icon={entry.icon}
                  className="size-6 rounded-md"
                />
                <div className="flex min-w-0 flex-1 flex-col">
                  <Label>
                    {entry.name}
                    {isCurrent ? <span className="sr-only">, current</span> : null}
                  </Label>
                  {entry.description ? (
                    <span className="text-muted truncate text-xs">
                      {entry.description}
                    </span>
                  ) : null}
                </div>
                {isCurrent ? (
                  <Check aria-hidden className="text-muted size-4 shrink-0" />
                ) : null}
              </Dropdown.Item>
            )
          })}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}

/**
 * The switcher of a locked shell: the same row (mark, name, chevrons), but
 * switched off. It opens no list, so no other application is named.
 */
function LockedSwitcher({ lock, label }: { lock: ShellLock; label: string }) {
  return (
    <ShellComingLater
      label={`${label}. Current: ${lock.appName}`}
      reason={lock.reason}
      className={cn(
        "bg-surface shadow-surface flex h-[34px] w-full cursor-not-allowed items-center gap-2 rounded-[10px] px-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-focus",
        TOUCH_ROW,
      )}
    >
      <ShellMark color={lock.mark.color} icon={lock.mark.icon} />
      <span className="text-foreground min-w-0 flex-1 truncate text-[13px] font-semibold">
        {lock.appName}
      </span>
      <ChevronsUpDown aria-hidden className="text-muted size-3 shrink-0" />
    </ShellComingLater>
  )
}

/** The row under a group ("New list"): a ghost button, outside the tree. */
function ActionRow({
  action,
  Link,
}: {
  action: ShellNavAction
  Link: RenderLink
}) {
  const className = cn(
    "text-muted hover:text-foreground hover:bg-default/60 flex h-[31px] w-full items-center gap-[13px] rounded-lg px-[10px] text-left text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus [&_svg]:size-[15px] [&_svg]:shrink-0",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-70 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted",
    "max-sm:min-h-11",
  )
  const content = (
    <>
      {action.icon ? <span aria-hidden>{action.icon}</span> : null}
      <span className="min-w-0 flex-1 truncate">{action.label}</span>
    </>
  )
  if (action.disabledReason) {
    return (
      <ShellComingLater
        label={action.label}
        reason={action.disabledReason}
        className={className}
        placement="right"
      >
        {content}
      </ShellComingLater>
    )
  }
  if (action.href) {
    return (
      <Link href={action.href} className={className}>
        {content}
      </Link>
    )
  }
  return (
    <Button
      variant="ghost"
      onPress={action.onAction}
      className={className}
    >
      {content}
    </Button>
  )
}

function NavGroups({
  appName,
  groups,
  navLabels,
  highlightPath,
  Link,
  idPrefix,
}: {
  appName: string
  groups: ShellNavGroup[]
  navLabels: boolean
  highlightPath: string
  Link: RenderLink
  idPrefix: string
}) {
  const active = findActiveItem(groups, highlightPath)
  return (
    <>
      {groups.map((group, index) => {
        if (group.items.length === 0 && !group.action) return null
        const heading = navLabels && group.label ? group.label : null
        return (
          <Sidebar.Group
            key={group.label ?? index}
            className={cn("shell-nav-group", !heading && index > 0 && "mt-2")}
          >
            {heading ? (
              <Sidebar.GroupLabel className="shell-nav-heading">
                {heading}
              </Sidebar.GroupLabel>
            ) : null}
            {group.items.length > 0 ? (
              <Sidebar.Menu
                aria-label={group.label ?? appName}
                showGuideLines={false}
              >
                {group.items.map((item) => (
                  <Sidebar.MenuItem
                    key={item.href}
                    id={idPrefix + item.href}
                    href={item.href}
                    isCurrent={item === active}
                    // Pro names the row from `textValue`, so the dot's text
                    // and the count go in here to be read out
                    // ("Inbox, Unread, 4").
                    textValue={[
                      item.label,
                      item.dot?.label,
                      item.count ? String(item.count) : undefined,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  >
                    {item.icon ? (
                      <Sidebar.MenuIcon>{item.icon}</Sidebar.MenuIcon>
                    ) : null}
                    <Sidebar.MenuLabel>{item.label}</Sidebar.MenuLabel>
                    {item.dot ? (
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          DOT_TONE[item.dot.tone],
                        )}
                      >
                        <span className="sr-only">{item.dot.label}</span>
                      </span>
                    ) : null}
                    {item.count ? (
                      <Sidebar.MenuChip>{item.count}</Sidebar.MenuChip>
                    ) : null}
                  </Sidebar.MenuItem>
                ))}
              </Sidebar.Menu>
            ) : null}
            {group.action ? <ActionRow action={group.action} Link={Link} /> : null}
          </Sidebar.Group>
        )
      })}
    </>
  )
}

function UserBlock({
  user,
  Link,
  settingsHref,
  navigate,
}: {
  user: ShellUser
  Link: RenderLink
  settingsHref?: string
  navigate: (href: string) => void
}) {
  return (
    <div className="flex h-11 items-center gap-1">
      <Dropdown>
        <Dropdown.Trigger
          className={cn(
            "hover:bg-default/60 flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus",
            TOUCH_ROW,
          )}
        >
          <Avatar size="sm" className="size-6 shrink-0">
            <Avatar.Fallback className="text-[10px]">{user.initials}</Avatar.Fallback>
          </Avatar>
          <span className="flex min-w-0 flex-1 flex-col">
            <span
              title={user.name}
              className="text-foreground truncate text-[13px] leading-4 font-medium"
            >
              {user.name}
            </span>
            <span
              title={user.email}
              className="text-muted truncate text-[11.5px] leading-4"
            >
              {user.email}
            </span>
          </span>
        </Dropdown.Trigger>
        <Dropdown.Popover placement="top start" className="w-[220px]">
          <Dropdown.Menu
            aria-label="Account"
            disabledKeys={settingsHref ? ["sign-out"] : ["settings", "sign-out"]}
            onAction={(key) => {
              if (key === "settings" && settingsHref) navigate(settingsHref)
            }}
          >
            <Dropdown.Item id="settings" textValue="Settings" className={TOUCH_ROW}>
              <Settings aria-hidden className="text-muted size-4" />
              {settingsHref ? (
                <Label>Settings</Label>
              ) : (
                <div className="flex min-w-0 flex-1 flex-col">
                  <Label>Settings</Label>
                  <Description>{COMING_LATER}</Description>
                </div>
              )}
            </Dropdown.Item>
            <Dropdown.Item id="sign-out" textValue="Sign out" className={TOUCH_ROW}>
              <LogOut aria-hidden className="text-muted size-4" />
              <div className="flex min-w-0 flex-1 flex-col">
                <Label>Sign out</Label>
                <Description>{COMING_LATER}</Description>
              </div>
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown.Popover>
      </Dropdown>
      {settingsHref ? (
        <Link href={settingsHref} aria-label="Settings" className={ICON_BUTTON}>
          <Settings aria-hidden />
        </Link>
      ) : (
        <ShellComingLater
          label="Settings"
          reason={COMING_LATER}
          className={ICON_BUTTON}
          placement="top"
        >
          <Settings aria-hidden />
        </ShellComingLater>
      )}
    </div>
  )
}

/**
 * The account block of a locked shell: a neutral guest over its detail
 * ("Guest", "View only"), switched off, and a switched-off cog. No menu.
 */
function LockedUserBlock({ lock }: { lock: ShellLock }) {
  return (
    <div className="flex h-11 items-center gap-1">
      <ShellComingLater
        label="Account"
        reason={lock.reason}
        placement="top"
        className={cn(
          "flex h-11 min-w-0 flex-1 cursor-not-allowed items-center gap-2 rounded-lg px-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-focus",
          TOUCH_ROW,
        )}
      >
        <Avatar size="sm" className="size-6 shrink-0">
          <Avatar.Fallback className="text-[10px]">{lock.guest.initials}</Avatar.Fallback>
        </Avatar>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-foreground truncate text-[13px] leading-4 font-medium">
            {lock.guest.name}
          </span>
          <span className="text-muted truncate text-[11.5px] leading-4">
            {lock.guest.detail}
          </span>
        </span>
      </ShellComingLater>
      <ShellComingLater
        label="Settings"
        reason={lock.reason}
        className={ICON_BUTTON}
        placement="top"
      >
        <Settings aria-hidden />
      </ShellComingLater>
    </div>
  )
}

function ShellSidebarBody({
  idPrefix,
  ...props
}: ShellSidebarProps & { idPrefix: string }) {
  const {
    appName,
    nav,
    navLabels,
    highlightPath,
    user,
    Link,
    switcher,
    settingsHref,
    settingsMode,
    settingsNav,
    settingsBack,
    navigate,
    logo,
    locked,
  } = props

  return (
    <>
      <Sidebar.Header className="shell-sidebar-header">
        {/* The logo starts on the switcher's left border and is as tall as
            the search icon (14px), centered on the same line. It draws in
            currentColor: dark in light mode, light in dark mode. */}
        <div className="flex h-10 items-center justify-between gap-2">
          <span className="text-foreground flex h-3.5 items-center [&_svg]:h-3.5 [&_svg]:w-auto">
            {logo}
          </span>
          <ShellComingLater
            label="Search"
            reason={locked ? locked.reason : COMING_LATER}
            className={ICON_BUTTON}
          >
            <Search aria-hidden />
          </ShellComingLater>
        </div>
        {locked ? (
          <LockedSwitcher lock={locked} label={switcher.label} />
        ) : (
          <SwitcherMenu switcher={switcher} />
        )}
      </Sidebar.Header>
      <Sidebar.Content className="shell-sidebar-content">
        <nav
          // The key restarts the fade when the nav swaps to Settings.
          key={settingsMode ? "settings" : "app"}
          aria-label={settingsMode ? "Settings" : appName}
          className="motion-safe:animate-in motion-safe:fade-in flex flex-col motion-safe:duration-[180ms] motion-safe:ease-out"
        >
          {settingsMode ? (
            <>
              <Link
                href={settingsBack}
                className={cn(
                  "text-foreground hover:bg-default/60 mb-2 flex h-[31px] items-center gap-1.5 rounded-lg px-[8px] text-[13px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus",
                  TOUCH_ROW,
                )}
              >
                <ChevronLeft aria-hidden className="text-muted size-3.5" />
                Settings
              </Link>
              <NavGroups
                appName="Settings"
                groups={settingsNav}
                navLabels
                highlightPath={highlightPath}
                Link={Link}
                idPrefix={idPrefix + "settings:"}
              />
            </>
          ) : (
            <NavGroups
              appName={appName}
              groups={nav}
              navLabels={navLabels}
              highlightPath={highlightPath}
              Link={Link}
              idPrefix={idPrefix}
            />
          )}
        </nav>
      </Sidebar.Content>
      <Sidebar.Footer className="shell-sidebar-footer">
        {locked ? (
          <LockedUserBlock lock={locked} />
        ) : (
          <UserBlock
            user={user}
            Link={Link}
            settingsHref={settingsHref}
            navigate={navigate}
          />
        )}
      </Sidebar.Footer>
    </>
  )
}

/** The desktop sidebar and the phone sheet, for the `AppLayout` slot. */
function ShellSidebar(props: ShellSidebarProps) {
  return (
    <>
      <Sidebar
        aria-label={props.appName}
        className="shell-sidebar"
        style={{ "--sidebar-width": "230px" } as React.CSSProperties}
      >
        <ShellSidebarBody {...props} idPrefix="" />
      </Sidebar>
      <Sidebar.Mobile backdrop="opaque" className="shell-sidebar">
        <ShellSidebarBody {...props} idPrefix="m:" />
      </Sidebar.Mobile>
    </>
  )
}

export { ShellSidebar }
export type { ShellSidebarProps }
