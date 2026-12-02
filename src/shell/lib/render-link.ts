import type * as React from "react"

/**
 * The link adapter the shell takes.
 *
 * The shell does not depend on a router, so each application supplies its
 * own link primitive (`next/link`, a React Router link, a plain anchor)
 * through this shape.
 *
 * It accepts all anchor props, not only `href`, `className` and `children`:
 * the shell passes refs, `aria-*` and `data-*` attributes and handlers, and
 * an adapter that drops them gives a link that looks right and does not
 * behave.
 */
export type RenderLink = (
  props: React.ComponentPropsWithRef<"a"> & { href: string },
) => React.ReactNode
