"use client"

import * as React from "react"

import { Description, Label } from "@heroui/react"
import { ContextMenu } from "@heroui-pro/react/context-menu"

import { cn } from "../lib/cn"

/**
 * The shell's right-click menu, on HeroUI Pro `ContextMenu`.
 *
 * Wrap the area that has actions in `ContextMenuArea`. A right click (or
 * the keyboard's context-menu key, or Shift+F10 on a focused element inside
 * the area, or a long press on touch) asks `getItems` for the actions of
 * the element under the pointer or in focus, and opens the menu at the
 * pointer with them.
 *
 *   <ContextMenuArea label="Row actions" getItems={(target) => itemsFor(target)}>
 *     ...rows...
 *   </ContextMenuArea>
 *
 * When `getItems` returns no items (a header, an empty area) the browser's
 * own menu shows, as before: the event never reaches Pro's trigger.
 */

type ContextMenuItem = {
  id: string
  label: string
  /** A 16px line icon, as an element: `<Pencil />`. */
  icon?: React.ReactNode
  /** A destructive action. It shows in the danger color. */
  danger?: boolean
  disabled?: boolean
  /**
   * A short line under the label. Use it to say why an item is switched
   * off: "Coming in a later release".
   */
  description?: string
  onAction: () => void
}

function isMenuKey(event: React.KeyboardEvent) {
  return (
    event.key === "ContextMenu" ||
    (event.key === "F10" && event.shiftKey) ||
    // macOS: Control + Enter.
    (event.key === "Enter" && event.ctrlKey)
  )
}

function ContextMenuArea({
  label,
  getItems,
  className,
  children,
}: {
  /** The menu's accessible name ("Row actions"). */
  label: string
  /** The actions for the element that was right-clicked or is in focus. */
  getItems: (target: HTMLElement) => ContextMenuItem[]
  className?: string
  children: React.ReactNode
}) {
  // The last items stay in state after the menu closes, so the closing
  // animation still has them.
  const [items, setItems] = React.useState<ContextMenuItem[]>([])
  const [open, setOpen] = React.useState(false)

  /**
   * Runs in the capture phase, before Pro's trigger sees the event: it
   * works out the items and stores them in the same update that opens the
   * menu. With no items it stops the event, so Pro never opens an empty
   * menu and the browser shows its own.
   */
  const resolve = (event: React.SyntheticEvent, target: EventTarget | null) => {
    const list = target instanceof HTMLElement ? getItems(target) : []
    if (list.length === 0) {
      event.stopPropagation()
      return
    }
    setItems(list)
  }

  return (
    <ContextMenu open={open} onOpenChange={setOpen}>
      <ContextMenu.Trigger
        className={cn("block", className)}
        onContextMenuCapture={(event: React.MouseEvent) => resolve(event, event.target)}
        onKeyDownCapture={(event: React.KeyboardEvent) => {
          if (isMenuKey(event)) resolve(event, event.target)
        }}
        // A long press on touch: work the items out when the press starts.
        onPointerDownCapture={(event: React.PointerEvent) => {
          if (event.pointerType === "touch" && event.target instanceof HTMLElement) {
            setItems(getItems(event.target))
          }
        }}
      >
        {children}
      </ContextMenu.Trigger>
      <ContextMenu.Popover className="min-w-[184px]">
        <ContextMenu.Menu
          aria-label={label}
          disabledKeys={items.filter((item) => item.disabled).map((item) => item.id)}
          onAction={(key) => items.find((item) => item.id === String(key))?.onAction()}
        >
          {items.map((item) => (
            <ContextMenu.Item
              key={item.id}
              id={item.id}
              textValue={item.label}
              variant={item.danger ? "danger" : undefined}
              // 44px touch target on phones; desktop keeps HeroUI's height.
              className="max-sm:min-h-11"
            >
              {item.icon ? (
                <span
                  aria-hidden
                  className={item.danger ? "[&_svg]:size-4" : "text-muted [&_svg]:size-4"}
                >
                  {item.icon}
                </span>
              ) : null}
              {item.description ? (
                <div className="flex min-w-0 flex-1 flex-col">
                  <Label>{item.label}</Label>
                  <Description>{item.description}</Description>
                </div>
              ) : (
                <Label>{item.label}</Label>
              )}
            </ContextMenu.Item>
          ))}
        </ContextMenu.Menu>
      </ContextMenu.Popover>
    </ContextMenu>
  )
}

export { ContextMenuArea }
export type { ContextMenuItem }
