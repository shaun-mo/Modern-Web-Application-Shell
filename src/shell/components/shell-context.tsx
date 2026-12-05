"use client"

import * as React from "react"

import { Tooltip } from "@heroui/react"

import { cn } from "../lib/cn"
import type { RenderLink } from "../lib/render-link"
import type { ShellNavGroup, ShellPage } from "../lib/shell-nav"

/**
 * What every part of the `Shell` shares: the application name, its home,
 * its link and router, and the page on screen. The layout parts
 * (`ShellPanel`, `ShellBare`) read it for their breadcrumb.
 */
type ShellContextValue = {
  appName: string
  home: string
  Link: RenderLink
  navigate: (href: string) => void
  /** The page on screen: its label and its nav row. */
  page: ShellPage
  /** The real address (path), for detail pages below their nav row. */
  location: string
  nav: ShellNavGroup[]
}

const ShellContext = React.createContext<ShellContextValue | null>(null)

function useShell(): ShellContextValue | null {
  return React.useContext(ShellContext)
}

const noop = () => () => {}

/**
 * False on the server and in the first client render, true after that. For
 * values the server cannot know (the stored theme).
 */
function useMounted(): boolean {
  return React.useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}

/** Below `sm` every control in the shell is at least 44px. */
const TOUCH_ROW = "max-sm:min-h-11"

/** A 26px icon button on the ground (top strip, sidebar header, cog). */
const ICON_BUTTON =
  "text-muted hover:text-foreground inline-flex size-[26px] shrink-0 items-center justify-center rounded-md transition-colors outline-none hover:bg-default/60 focus-visible:ring-2 focus-visible:ring-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted max-sm:min-h-11 max-sm:min-w-11 [&_svg]:size-3.5"

/**
 * A control that is shown but switched off, and says why: `aria-disabled`
 * (so it stays in the tab order), the reason in a tooltip on hover, focus
 * and tap, and the same text linked through `aria-describedby`.
 */
function ShellComingLater({
  label,
  reason,
  className,
  children,
  placement = "bottom",
}: {
  /** The accessible name. */
  label: string
  reason: string
  className?: string
  children: React.ReactNode
  placement?: "top" | "bottom" | "left" | "right"
}) {
  const [open, setOpen] = React.useState(false)
  const reasonId = React.useId()

  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null
      if (!target?.closest(`[data-coming-later="${reasonId}"]`)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [open, reasonId])

  return (
    <>
      <Tooltip isOpen={open} onOpenChange={setOpen} delay={300}>
        <Tooltip.Trigger
          render={(props) => (
            <button
              {...(props as React.ComponentProps<"button">)}
              type="button"
            />
          )}
          aria-label={label}
          aria-disabled="true"
          aria-describedby={reasonId}
          data-coming-later={reasonId}
          onClick={() => setOpen(true)}
          onPointerUp={(event) => {
            if (event.pointerType !== "mouse") setOpen(true)
          }}
          className={cn("pointer-events-auto", className)}
        >
          {children}
        </Tooltip.Trigger>
        <Tooltip.Content placement={placement}>{reason}</Tooltip.Content>
      </Tooltip>
      <span id={reasonId} className="sr-only">
        {reason}
      </span>
    </>
  )
}

const COMING_LATER = "Coming in a later release"

export {
  COMING_LATER,
  ICON_BUTTON,
  ShellComingLater,
  ShellContext,
  TOUCH_ROW,
  useMounted,
  useShell,
}
export type { ShellContextValue }
