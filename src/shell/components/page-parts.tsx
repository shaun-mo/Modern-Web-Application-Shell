import * as React from "react"

import { cn } from "../lib/cn"
import { PageHeader } from "./page-header"
import { ShellEmptyState } from "./shell-layouts"

/**
 * The parts a page is built from inside the shell: the page column, a
 * two-column home grid, a titled list card with rows, a status pill and a
 * placeholder for a section with no content yet.
 *
 * Server-safe: no state, no handlers here. `PageHeader` and the empty state
 * are client parts (they talk to the shell's containers) and are imported in.
 */

type Tone = "accent" | "success" | "warning" | "danger" | "default"

const CHIP: Record<Tone, string> = {
  accent: "chip--accent",
  success: "chip--success",
  warning: "chip--warning",
  danger: "chip--danger",
  default: "chip--default",
}

/**
 * A status label: a HeroUI chip.
 *
 * One style: `soft`. A chip with a meaning (good, warning, late, new) is
 * soft in the color of that meaning. A neutral chip (a plain fact, a count,
 * a draft) is soft gray, so it still reads as a pill.
 */
function StatusPill({
  tone = "default",
  children,
}: {
  tone?: Tone
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        "chip chip--sm chip--soft shrink-0 whitespace-nowrap",
        CHIP[tone],
      )}
    >
      <span className="chip__label">{children}</span>
    </span>
  )
}

/** The page column. Keeps every page the same width. */
function Page({
  children,
  className,
  table = false,
}: {
  children: React.ReactNode
  className?: string
  /**
   * A table page. The column keeps its width and takes the full height of
   * the panel, so a `DataGrid` runs down to the bottom edge and scrolls
   * inside itself. Other pages scroll as a whole.
   */
  table?: boolean
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[1080px] flex-col gap-5 px-4 py-6 sm:px-7 sm:py-8",
        table && "h-full min-h-0",
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Main column and the narrow column on the right (288px from `lg`). */
function HomeGrid({
  children,
  aside,
}: {
  children: React.ReactNode
  aside: React.ReactNode
}) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_344px]">
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
      <div className="flex min-w-0 flex-col gap-4">{aside}</div>
    </div>
  )
}

/** A titled white card that holds a list. */
function ListCard({
  title,
  count,
  action,
  children,
}: {
  title: string
  count?: number
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section aria-label={title} className="app-card flex flex-col p-2">
      <header className="flex items-center gap-2 px-2 pt-1.5 pb-2">
        <h2 className="text-foreground text-[13px] font-semibold">{title}</h2>
        {count != null ? (
          <span className="chip chip--tertiary chip--default chip--sm tabular-nums">
            <span className="chip__label">{count}</span>
          </span>
        ) : null}
        {action ? (
          // A link or button passed as the action gets a 44px touch target
          // on phones. Plain text is left as it is.
          <span className="text-muted ml-auto text-[12px] max-sm:[&_a,&_button]:inline-flex max-sm:[&_a,&_button]:min-h-11 max-sm:[&_a,&_button]:items-center">
            {action}
          </span>
        ) : null}
      </header>
      <ul className="flex flex-col">{children}</ul>
    </section>
  )
}

/** One row of a `ListCard`: a lead mark, a name, a detail, a pill, a tail. */
function ListRow({
  lead,
  name,
  detail,
  pill,
  tail,
  strong = false,
}: {
  lead?: React.ReactNode
  name: string
  detail?: string
  pill?: React.ReactNode
  tail?: React.ReactNode
  strong?: boolean
}) {
  return (
    <li className="hover:bg-default/60 flex h-[38px] items-center gap-3 rounded-lg px-2 transition-colors">
      {lead ? <span className="flex shrink-0 items-center">{lead}</span> : null}
      {/* On a phone the name takes the room that is left and the pill may
          shrink, so nothing in the row runs past the card. */}
      <span
        className={cn(
          "text-foreground min-w-0 flex-1 truncate text-[13px] sm:w-[168px] sm:flex-none sm:shrink-0",
          strong ? "font-semibold" : "font-medium",
        )}
      >
        {name}
      </span>
      <span className="text-muted hidden min-w-0 flex-1 truncate text-[13px] sm:block">
        {detail}
      </span>
      <span className="flex min-w-0 shrink items-center gap-2 sm:shrink-0 sm:gap-3">
        {pill ? (
          <span className="flex min-w-0 overflow-hidden [&_.chip]:max-w-full [&_.chip__label]:truncate">
            {pill}
          </span>
        ) : null}
        {tail ? (
          <span className="text-muted shrink-0 text-right text-[11.5px] tabular-nums sm:w-12">
            {tail}
          </span>
        ) : null}
      </span>
    </li>
  )
}

/**
 * A section that has a place in the navigation and no content yet: the
 * shell's empty state, filling the panel (dashed outline, icon, title, one
 * line, and buttons to the app's home and its next section).
 */
function SectionPlaceholder({
  title,
  actions,
  icon,
}: {
  title: string
  /** Shown in the panel header, as in `PageHeader`. */
  actions?: React.ReactNode
  icon?: React.ReactNode
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader title={title} actions={actions} />
      <ShellEmptyState
        icon={icon}
        title={"Nothing in " + title + " yet"}
        description={"This section comes in a later release. Until then, start from Home."}
        className="flex-1"
      />
    </div>
  )
}

export { HomeGrid, ListCard, ListRow, Page, PageHeader, SectionPlaceholder, StatusPill }
export type { Tone }
