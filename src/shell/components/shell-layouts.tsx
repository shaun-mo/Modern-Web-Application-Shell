"use client"

import * as React from "react"

import { EmptyState } from "@heroui-pro/react/empty-state"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Inbox,
} from "lucide-react"

import { cn } from "../lib/cn"
import { pathOf } from "../lib/shell-nav"
import { ICON_BUTTON, useShell } from "./shell-context"

/**
 * The layout parts of the `Shell`'s content area. The Shell picks one per
 * address (`frames`, a nav item's `frame`, `homeFrame`); a page that needs
 * more composes them itself.
 *
 *   panel    ShellPanel + ShellPanelHeader   one white panel (a table, a document, a board)
 *   bare     ShellBare                        cards straight on the ground (dashboards)
 *   custom   ShellSplit / ShellPanel ...       list + detail (mail, tickets, contacts)
 *   settings ShellSettingsLayout              a centered column of cards
 *
 * The header rule: a container has ONE header row. A primary container shows
 * a small title on the left and its actions on the right; no breadcrumb, no
 * subtitle. A detail container opened from a list shows a breadcrumb instead
 * of the title, and every parent crumb is a working link back.
 *
 * The scroll rule: the shell never scrolls. Only a container's own body does.
 */

/**
 * A container's scrolling body: a thin, light scroll bar, as the browser
 * draws it. `relative` keeps absolutely positioned children (screen-reader
 * tables, `sr-only` text) inside the scroller; without it they escape and
 * make the whole page taller than the window.
 */
const SCROLLER =
  "relative min-h-0 [scrollbar-color:color-mix(in_oklab,var(--foreground)_18%,transparent)_transparent] [scrollbar-width:thin]"

const CONTAINER =
  "bg-surface rounded-xl shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_5%,transparent)]"

/* ---------------------------------------------------------------------------
 * Header slots. A page's `PageHeader` (app-home) does not draw a second
 * header inside a panel: it sends its title and actions into these two
 * places in the panel's header row through portals.
 * ------------------------------------------------------------------------- */

type PanelSlots = {
  title: HTMLElement | null
  actions: HTMLElement | null
}
type PanelSlotSetters = {
  setTitle: (el: HTMLElement | null) => void
  setActions: (el: HTMLElement | null) => void
}

const PanelSlotsContext = React.createContext<PanelSlots | null>(null)
const PanelSlotSettersContext = React.createContext<PanelSlotSetters | null>(null)

/** The header slots of the panel a page sits in, or null outside a panel. */
function usePanelSlots(): PanelSlots | null {
  return React.useContext(PanelSlotsContext)
}

/** One white container on the ground. Its body scrolls under its header. */
function ShellPanel({
  header,
  children,
  className,
  scroll = true,
}: {
  header?: React.ReactNode
  children: React.ReactNode
  className?: string
  /** Off: the children manage their own scrolling. */
  scroll?: boolean
}) {
  const [title, setTitle] = React.useState<HTMLElement | null>(null)
  const [actions, setActions] = React.useState<HTMLElement | null>(null)
  const slots = React.useMemo(() => ({ title, actions }), [title, actions])
  const setters = React.useMemo(() => ({ setTitle, setActions }), [])

  return (
    <PanelSlotSettersContext.Provider value={setters}>
      <PanelSlotsContext.Provider value={header ? slots : null}>
        <section
          className={cn(
            CONTAINER,
            "flex h-full min-h-0 min-w-0 flex-col overflow-hidden",
            "max-md:rounded-none max-md:shadow-none",
            className,
          )}
        >
          {header}
          {scroll ? (
            <div className={cn(SCROLLER, "flex-1 overflow-y-auto overscroll-contain")}>
              <div className="h-full">{children}</div>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col">{children}</div>
          )}
        </section>
      </PanelSlotsContext.Provider>
    </PanelSlotSettersContext.Provider>
  )
}

type ShellCrumb = { label: string; href?: string }

/**
 * A detail container's breadcrumb: every parent is a link back, the last
 * crumb is the current item. `current` replaces the last crumb's text.
 */
function BreadcrumbLine({
  crumbs,
  current,
  className,
}: {
  crumbs: ShellCrumb[]
  current?: React.ReactNode
  className?: string
}) {
  const shell = useShell()
  const Link = shell?.Link
  const parents = crumbs.slice(0, -1)
  const last = crumbs[crumbs.length - 1]
  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
      <ol className="flex min-w-0 items-center gap-1 text-xs">
        {parents.map((crumb) => (
          <li key={crumb.label} className="flex min-w-0 shrink-0 items-center gap-1">
            {crumb.href && Link ? (
              <Link
                href={crumb.href}
                className="text-muted hover:text-foreground truncate rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-focus max-sm:py-3"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="text-muted truncate">{crumb.label}</span>
            )}
            <ChevronRight aria-hidden className="text-muted size-3 shrink-0" />
          </li>
        ))}
        <li
          aria-current="page"
          className="text-foreground min-w-0 truncate font-medium"
        >
          {current ?? last?.label}
        </li>
      </ol>
    </nav>
  )
}

/**
 * The 42px header row of a container.
 *
 *   primary:  Title ............................ [actions]
 *   detail:   Parent > Item ........ 2 / 5 ^ v  [actions]
 *
 * With no `title` and no `crumbs` it takes the shell's page: the nav row's
 * label, or, on a page below its nav row (a document opened from a list),
 * a breadcrumb back to that row. A `PageHeader` on the page fills the title
 * and the actions through slots.
 */
function ShellPanelHeader({
  title,
  crumbs,
  position,
  actions,
  onBack,
  inset = "detail",
}: {
  title?: React.ReactNode
  /** A detail container's breadcrumb. Parents need an `href`. */
  crumbs?: ShellCrumb[]
  position?: {
    index: number
    total: number
    onPrev: () => void
    onNext: () => void
  }
  actions?: React.ReactNode
  /** Shows a Back button below 1024px (list + detail on a narrow screen). */
  onBack?: () => void
  inset?: "list" | "detail"
}) {
  const shell = useShell()
  const setters = React.useContext(PanelSlotSettersContext)

  // The shell's own page: a detail below its nav row gets a crumb back.
  let autoCrumbs: ShellCrumb[] | null = null
  let autoTitle: string | null = null
  if (!title && !crumbs && shell) {
    const { page, location } = shell
    const isDetail = page.navHref != null && pathOf(location) !== page.navHref
    if (isDetail) {
      autoCrumbs = [{ label: page.label, href: page.navHref! }, { label: "Details" }]
    } else {
      autoTitle = page.label
    }
  }
  const trail = crumbs ?? autoCrumbs

  // The page's PageHeader title goes into this slot; while it is empty, the
  // default text after it shows (CSS: `.shell-title-slot:empty`).
  const titleSlot = (
    <span ref={setters?.setTitle} className="shell-title-slot" />
  )

  const atStart = position ? position.index <= 1 : true
  const atEnd = position ? position.index >= position.total : true

  return (
    <header
      className={cn(
        "border-border flex h-[46px] shrink-0 items-center gap-2 border-b",
        inset === "list" ? "px-4" : "px-5 max-md:px-4",
      )}
    >
      {onBack ? (
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className={cn(ICON_BUTTON, "-ml-1 lg:hidden")}
        >
          <ChevronLeft aria-hidden />
        </button>
      ) : null}
      <div className="flex min-w-0 flex-1 items-center">
        {trail ? (
          <BreadcrumbLine
            crumbs={trail}
            current={
              <>
                {titleSlot}
                <span className="shell-title-default">
                  {trail[trail.length - 1]?.label}
                </span>
              </>
            }
          />
        ) : (
          <h1 className="text-foreground flex min-w-0 text-[13px] font-semibold">
            <span className="truncate">
              {titleSlot}
              <span className="shell-title-default">{title ?? autoTitle}</span>
            </span>
          </h1>
        )}
      </div>
      {position ? (
        <div className="flex items-center gap-0.5">
          <span className="text-muted mr-1 text-[11px] tabular-nums">
            {position.index} / {position.total}
          </span>
          <button
            type="button"
            aria-label="Previous item"
            aria-disabled={atStart || undefined}
            onClick={atStart ? undefined : position.onPrev}
            className={ICON_BUTTON}
          >
            <ChevronUp aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Next item"
            aria-disabled={atEnd || undefined}
            onClick={atEnd ? undefined : position.onNext}
            className={ICON_BUTTON}
          >
            <ChevronDown aria-hidden />
          </button>
        </div>
      ) : null}
      <div
        ref={setters?.setActions}
        className="flex shrink-0 items-center gap-1.5 empty:hidden"
      />
      {actions ? (
        <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
      ) : null}
    </header>
  )
}

/**
 * Cards straight on the ground (Home, dashboards, Analytics): each card is its
 * own white container. The page's own header stays as it is.
 */
function ShellBare({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(SCROLLER, "h-full overflow-y-auto overscroll-contain")}>
      {children}
    </div>
  )
}

/**
 * A list column (320) beside a detail panel, 7px apart. Below 1024px one
 * panel shows at a time: `showDetail` picks which.
 */
function ShellSplit({
  list,
  detail,
  showDetail,
}: {
  list: React.ReactNode
  detail: React.ReactNode
  showDetail: boolean
}) {
  return (
    <div className="flex h-full min-h-0 gap-[7px]">
      <div
        className={cn(
          "h-full min-h-0 w-[320px] shrink-0 max-lg:w-full",
          showDetail && "max-lg:hidden",
        )}
      >
        {list}
      </div>
      <div
        className={cn(
          "h-full min-h-0 min-w-0 flex-1",
          !showDetail && "max-lg:hidden",
        )}
      >
        {detail}
      </div>
    </div>
  )
}

type ShellEmptyAction = { label: string; href: string }

const PRIMARY_LINK =
  "button button--primary button--sm max-sm:min-h-11"
const SECONDARY_LINK =
  "button button--secondary button--sm max-sm:min-h-11"

/**
 * The empty state of a page or a detail panel: it fills the container (full
 * height and width) inside a dashed outline, with an icon, a title, one line
 * and two buttons that lead somewhere real. Built on Pro `EmptyState`.
 *
 * Inside the shell the buttons default to the app's home and its next nav
 * section; pass `primary` / `secondary` to point them elsewhere, or `null`
 * to leave one out.
 */
function ShellEmptyState({
  icon,
  title,
  description,
  primary,
  secondary,
  className,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  primary?: ShellEmptyAction | null
  secondary?: ShellEmptyAction | null
  className?: string
}) {
  const shell = useShell()
  const here = shell ? pathOf(shell.location) : ""
  const homeAction =
    shell && pathOf(shell.home) !== here
      ? { label: "Go to Home", href: shell.home }
      : null
  const next = shell?.nav
    .flatMap((group) => group.items)
    .find(
      (item) =>
        item.href !== pathOf(shell.home) &&
        item.href !== here &&
        item.href !== shell.page.navHref,
    )
  const nextAction = next ? { label: "Open " + next.label, href: next.href } : null

  const first = primary === undefined ? homeAction : primary
  const second = secondary === undefined ? nextAction : secondary
  const Link = shell?.Link

  const button = (action: ShellEmptyAction, className: string) =>
    Link ? (
      <Link href={action.href} className={className}>
        {action.label}
      </Link>
    ) : (
      <a href={action.href} className={className}>
        {action.label}
      </a>
    )

  return (
    <div className={cn("flex h-full min-h-[280px] p-3", className)}>
      <EmptyState className="border-border flex h-full w-full flex-1 items-center justify-center rounded-xl border border-dashed">
        <EmptyState.Header>
          <EmptyState.Media variant="icon">{icon ?? <Inbox />}</EmptyState.Media>
          <EmptyState.Title>{title}</EmptyState.Title>
          {description ? (
            <EmptyState.Description>{description}</EmptyState.Description>
          ) : null}
        </EmptyState.Header>
        {first || second ? (
          <EmptyState.Content className="flex-row flex-wrap justify-center gap-2">
            {first ? button(first, PRIMARY_LINK) : null}
            {second ? button(second, SECONDARY_LINK) : null}
          </EmptyState.Content>
        ) : null}
      </EmptyState>
    </div>
  )
}

/** The detail panel when nothing is selected: the same empty state. */
function ShellEmptyDetail({
  title,
  description,
  icon,
  primary,
  secondary,
}: {
  title: string
  description?: string
  icon?: React.ReactNode
  primary?: ShellEmptyAction | null
  secondary?: ShellEmptyAction | null
}) {
  return (
    <ShellEmptyState
      icon={icon}
      title={title}
      description={description}
      primary={primary}
      secondary={secondary}
    />
  )
}

/** Settings: a centered column of grouped cards on the ground. */
function ShellSettingsLayout({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  // Titles only: no description line under the title.
  return (
    <div className={cn(SCROLLER, "h-full overflow-y-auto overscroll-contain")}>
      <div className="mx-auto flex w-full max-w-[585px] flex-col gap-6 px-4 pt-8 pb-12">
        <div className="flex flex-col gap-1">
          <h1 className="text-foreground text-lg font-semibold tracking-[-0.01em]">
            {title}
          </h1>
        </div>
        {children}
      </div>
    </div>
  )
}

/** A titled group of settings rows on a white card. */
function ShellSettingsGroup({
  title,
  children,
}: {
  title?: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-2">
      {title ? (
        <h2 className="text-muted px-1 text-[11px] font-medium">{title}</h2>
      ) : null}
      <div className={cn(CONTAINER, "divide-border flex flex-col divide-y")}>
        {children}
      </div>
    </section>
  )
}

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
  usePanelSlots,
}
export type { ShellCrumb, ShellEmptyAction }
