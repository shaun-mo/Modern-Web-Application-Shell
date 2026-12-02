"use client"

import * as React from "react"
import { createPortal } from "react-dom"

import { usePanelSlots } from "./shell-layouts"

/**
 * The title and actions at the top of a page. Titles only: there is no
 * subtitle or description line.
 *
 * Inside a shell panel it draws nothing of its own: the panel's one
 * header row already is the page's header, so the title
 * goes into that row's title and the actions to its right.
 *
 * Outside a panel (a bare page of cards on the ground, or no shell) it is
 * the page's own header.
 */
function PageHeader({
  title,
  actions,
}: {
  title: string
  actions?: React.ReactNode
}) {
  const slots = usePanelSlots()

  if (slots) {
    return (
      <>
        {slots.title ? createPortal(title, slots.title) : null}
        {slots.actions && actions ? createPortal(actions, slots.actions) : null}
      </>
    )
  }

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-foreground text-[22px] leading-7 font-semibold tracking-[-0.01em]">
          {title}
        </h1>
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export { PageHeader }
