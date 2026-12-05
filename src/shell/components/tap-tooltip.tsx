"use client"

import * as React from "react"

import { Tooltip } from "@heroui/react"

import { cn } from "../lib/cn"

/**
 * A small button that shows a note in a tooltip on hover, keyboard focus and
 * tap. Escape, leaving the button and a press anywhere else close it.
 *
 * The note is also linked through `aria-describedby` to a hidden span that
 * always holds it, so a screen reader hears it whether or not the tooltip is
 * open. Pressing the button does nothing else. Below `sm` the button has a
 * 44px invisible hit area.
 *
 * The same behavior as the shell's switched-off controls (`ShellComingLater`),
 * for a control that is not switched off: the "Changed" marker in a table.
 */
function TapTooltip({
  label,
  content,
  children,
  className,
  placement = "top",
}: {
  /** The accessible name of the button: "Changed". */
  label: string
  /** The note in the tooltip. Plain text. */
  content: string
  /** What the button shows. */
  children: React.ReactNode
  className?: string
  placement?: "top" | "bottom" | "left" | "right"
}) {
  const [open, setOpen] = React.useState(false)
  const noteId = React.useId()

  // A tap does not always focus the button, so blur cannot close the
  // tooltip. A press anywhere else does.
  React.useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element | null
      if (!target?.closest(`[data-tap-tooltip="${noteId}"]`)) setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown, true)
    return () => document.removeEventListener("pointerdown", onPointerDown, true)
  }, [open, noteId])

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
          aria-describedby={noteId}
          data-tap-tooltip={noteId}
          // A press or a tap opens the note. A tap is caught on pointer-up
          // too, because the trigger closes the tooltip on pointer-down and
          // some touch browsers send no click after it.
          onClick={() => setOpen(true)}
          onPointerUp={(event) => {
            if (event.pointerType !== "mouse") setOpen(true)
          }}
          className={cn(
            "relative inline-flex cursor-default items-center outline-none focus-visible:ring-2 focus-visible:ring-focus",
            "max-sm:after:absolute max-sm:after:top-1/2 max-sm:after:left-1/2 max-sm:after:size-11 max-sm:after:-translate-x-1/2 max-sm:after:-translate-y-1/2 max-sm:after:content-['']",
            className,
          )}
        >
          {children}
        </Tooltip.Trigger>
        <Tooltip.Content placement={placement} className="max-w-[320px]">
          {content}
        </Tooltip.Content>
      </Tooltip>
      <span id={noteId} className="sr-only">
        {content}
      </span>
    </>
  )
}

export { TapTooltip }
