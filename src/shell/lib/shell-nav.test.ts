import { describe, expect, it } from "vitest"

import {
  defaultHome,
  describePage,
  findActiveItem,
  frameFor,
  isActive,
  pathOf,
  type ShellNavGroup,
} from "./shell-nav"

const NAV: ShellNavGroup[] = [
  {
    items: [
      { label: "Home", href: "/", exact: true },
      { label: "Files", href: "/files" },
      { label: "Search", href: "/search" },
    ],
  },
  { label: "Reports", items: [{ label: "Analytics", href: "/analytics" }] },
]

describe("isActive", () => {
  it("matches an exact row only on its own path", () => {
    expect(isActive({ label: "Home", href: "/home", exact: true }, "/home")).toBe(true)
    expect(isActive({ label: "Home", href: "/home", exact: true }, "/home/inbox")).toBe(false)
  })

  it("matches a prefix row on its path and below, not on a longer name", () => {
    const item = { label: "Files", href: "/files" }
    expect(isActive(item, "/files")).toBe(true)
    expect(isActive(item, "/files/42")).toBe(true)
    expect(isActive(item, "/filesx")).toBe(false)
  })

  it("never lets a root row match every path", () => {
    expect(isActive({ label: "Root", href: "/" }, "/files")).toBe(false)
  })
})

describe("findActiveItem", () => {
  it("prefers the longest matching row", () => {
    const nav: ShellNavGroup[] = [
      {
        items: [
          { label: "Home", href: "/home" },
          { label: "Inbox", href: "/home/inbox" },
        ],
      },
    ]
    expect(findActiveItem(nav, "/home/inbox")?.label).toBe("Inbox")
    expect(findActiveItem(nav, "/home/other")?.label).toBe("Home")
  })
})

describe("describePage", () => {
  it("names a page by its nav row", () => {
    expect(describePage("/search", "/search", NAV, "/settings", "Acme")).toEqual({
      label: "Search",
      navHref: "/search",
    })
  })

  it("follows the application's highlight path (a viewer page to its list row)", () => {
    expect(describePage("/viewer/7", "/files", NAV, "/settings", "Acme")).toEqual({
      label: "Files",
      navHref: "/files",
    })
  })

  it("names Settings pages Settings", () => {
    expect(describePage("/settings", "/settings", NAV, "/settings", "Acme")).toEqual({
      label: "Settings",
      navHref: "/settings",
    })
  })

  it("falls back to the application name for an unknown page", () => {
    expect(describePage("/nowhere", "/nowhere", NAV, undefined, "Acme")).toEqual({
      label: "Acme",
      navHref: null,
    })
  })
})

describe("frameFor", () => {
  const frames = [
    { match: "/", exact: true, frame: "bare" as const },
    { match: "/inbox", frame: "custom" as const },
  ]

  it("puts Settings first", () => {
    expect(frameFor("/settings", [{ match: "/settings", frame: "bare" }], "/settings")).toBe(
      "settings",
    )
  })

  it("then uses the rules in order", () => {
    expect(frameFor("/", frames, "/settings")).toBe("bare")
    expect(frameFor("/inbox/3?m=1", frames, "/settings")).toBe("custom")
  })

  it("defaults to one panel", () => {
    expect(frameFor("/files", frames, "/settings")).toBe("panel")
    expect(frameFor("/files", undefined, undefined)).toBe("panel")
  })
})

describe("defaultHome", () => {
  it("is the first exact row", () => {
    expect(defaultHome(NAV)).toBe("/")
  })

  it("falls back to the first row, then to the root", () => {
    expect(defaultHome([{ items: [{ label: "A", href: "/a" }] }])).toBe("/a")
    expect(defaultHome([])).toBe("/")
  })
})

describe("pathOf", () => {
  it("drops the search and hash", () => {
    expect(pathOf("/a/b?x=1#y")).toBe("/a/b")
    expect(pathOf("/a")).toBe("/a")
  })
})
