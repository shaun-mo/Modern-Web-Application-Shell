import type { ComponentType } from "react"

import { cn } from "../lib/cn"

/**
 * The square mark of a switcher entry: a flat colored square with the
 * entry's icon in white. `color` is data (an application or organization
 * color), not theme. The browser tab icon (`src/app/icon.svg`) can be the
 * same drawing: a rounded square in the flat color, the icon in white, no
 * gradient, no gloss.
 */
function ShellMark({
  color,
  icon: Icon,
  className,
}: {
  color: string
  icon: ComponentType<{ className?: string; strokeWidth?: number }>
  className?: string
}) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className={cn(
        "flex size-[18px] shrink-0 items-center justify-center rounded-[5px] text-white",
        className,
      )}
    >
      <Icon className="size-[62%]" strokeWidth={2.25} />
    </span>
  )
}

export { ShellMark }
