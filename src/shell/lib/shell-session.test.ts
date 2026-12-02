import { describe, expect, it } from "vitest"

import {
  HISTORY_LIMIT,
  RECENT_LIMIT,
  applyLocation,
  canBack,
  canForward,
  closeTab,
  emptySession,
  markPending,
  newHomeTab,
  parseSession,
  rememberHref,
  serializeSession,
  type ShellSession,
  type ShellTab,
} from "./shell-session"

const page = (label: string, navHref: string | null = null) => ({ label, navHref })

function visit(...paths: string[]): ShellSession {
  return paths.reduce(
    (session, path) => applyLocation(session, path, page(path.slice(1) || "home", path)),
    emptySession(),
  )
}

const HOME: ShellTab = { id: "/home", href: "/home", navHref: "/home", label: "Home" }

describe("applyLocation: history", () => {
  it("starts the history on the first visit", () => {
    const session = visit("/a")
    expect(session.history).toMatchObject({ entries: ["/a"], index: 0 })
    expect(canBack(session)).toBe(false)
    expect(canForward(session)).toBe(false)
  })

  it("pushes a new page", () => {
    const session = visit("/a", "/b", "/c")
    expect(session.history.entries).toEqual(["/a", "/b", "/c"])
    expect(session.history.index).toBe(2)
    expect(canBack(session)).toBe(true)
  })

  it("changes nothing when the same page shows again (reload)", () => {
    const session = visit("/a", "/b")
    expect(applyLocation(session, "/b", page("b", "/b"))).toBe(session)
  })

  it("moves back and forward on popstate, using the shell's pending direction", () => {
    let session = visit("/a", "/b", "/c")
    session = applyLocation(markPending(session, "back"), "/b", page("b"), "pop")
    expect(session.history.index).toBe(1)
    session = applyLocation(markPending(session, "back"), "/a", page("a"), "pop")
    expect(session.history.index).toBe(0)
    expect(canBack(session)).toBe(false)
    session = applyLocation(markPending(session, "forward"), "/b", page("b"), "pop")
    expect(session.history.index).toBe(1)
    expect(canForward(session)).toBe(true)
    expect(session.history.pending).toBeNull()
  })

  it("follows the browser's own Back and Forward (popstate, no pending)", () => {
    let session = visit("/a", "/b", "/c")
    session = applyLocation(session, "/b", page("b"), "pop")
    expect(session.history.index).toBe(1)
    session = applyLocation(session, "/c", page("c"), "pop")
    expect(session.history.index).toBe(2)
    expect(session.history.entries).toEqual(["/a", "/b", "/c"])
  })

  it("jumps several steps on one popstate (a long press on Back)", () => {
    const session = applyLocation(visit("/a", "/b", "/c", "/d"), "/a", page("a"), "pop")
    expect(session.history.index).toBe(0)
    expect(session.history.entries).toHaveLength(4)
  })

  it("treats a tab or History click back to the previous page as a new page", () => {
    // A, then B, then the tab for A: the browser can go Back to B and has
    // nothing ahead, so the shell must say the same.
    const session = applyLocation(visit("/a", "/b"), "/a", page("a"))
    expect(session.history.entries).toEqual(["/a", "/b", "/a"])
    expect(session.history.index).toBe(2)
    expect(canBack(session)).toBe(true)
    expect(canForward(session)).toBe(false)
  })

  it("drops the forward entries when a new page follows a Back", () => {
    let session = visit("/a", "/b", "/c")
    session = applyLocation(markPending(session, "back"), "/b", page("b"), "pop")
    session = applyLocation(session, "/d", page("d"))
    expect(session.history.entries).toEqual(["/a", "/b", "/d"])
    expect(canForward(session)).toBe(false)
  })

  it("keeps at most 50 entries", () => {
    const paths = Array.from({ length: HISTORY_LIMIT + 10 }, (_, i) => "/p" + i)
    const session = visit(...paths)
    expect(session.history.entries).toHaveLength(HISTORY_LIMIT)
    expect(session.history.entries[0]).toBe("/p10")
    expect(session.history.index).toBe(HISTORY_LIMIT - 1)
  })
})

describe("applyLocation: tabs and recent pages", () => {
  it("adds one tab per page and never a duplicate", () => {
    const session = visit("/a", "/b", "/a")
    expect(session.tabs.map((tab) => tab.id)).toEqual(["/a", "/b"])
    expect(session.activeId).toBe("/a")
  })

  it("keeps recent pages unique, newest first, at most 10", () => {
    let session = visit("/a", "/b", "/a")
    expect(session.recent.map((item) => item.href)).toEqual(["/a", "/b"])
    session = visit(...Array.from({ length: 15 }, (_, i) => "/r" + i))
    expect(session.recent).toHaveLength(RECENT_LIMIT)
    expect(session.recent[0]!.href).toBe("/r14")
  })
})

describe("closeTab", () => {
  const three = () => visit("/a", "/b", "/c")

  it("removes a tab that is not active and goes nowhere", () => {
    const result = closeTab(three(), "/a", HOME)
    expect(result.session.tabs.map((tab) => tab.id)).toEqual(["/b", "/c"])
    expect(result.session.activeId).toBe("/c")
    expect(result.goTo).toBeNull()
  })

  it("shows the left neighbor after closing the active middle tab", () => {
    const session = { ...three(), activeId: "/b" }
    const result = closeTab(session, "/b", HOME)
    expect(result.goTo?.id).toBe("/a")
    expect(result.session.activeId).toBe("/a")
  })

  it("shows the right neighbor after closing the active first tab", () => {
    const session = { ...three(), activeId: "/a" }
    const result = closeTab(session, "/a", HOME)
    expect(result.goTo?.id).toBe("/b")
  })

  it("opens the home page after closing the last tab", () => {
    const result = closeTab(visit("/a"), "/a", HOME)
    expect(result.session.tabs).toEqual([HOME])
    expect(result.goTo).toEqual(HOME)
  })
})

describe("newHomeTab", () => {
  it("makes an existing home tab active", () => {
    const session = visit("/home", "/b")
    const result = newHomeTab(session, HOME)
    expect(result.session.tabs).toHaveLength(2)
    expect(result.session.activeId).toBe("/home")
  })

  it("adds a home tab at the end when there is none", () => {
    const result = newHomeTab(visit("/a"), HOME)
    expect(result.session.tabs.map((tab) => tab.id)).toEqual(["/a", "/home"])
    expect(result.goTo.id).toBe("/home")
  })
})

describe("rememberHref", () => {
  it("keeps the search of the active page", () => {
    const session = rememberHref(visit("/a", "/b"), "/b?q=report")
    expect(session.tabs.find((tab) => tab.id === "/b")?.href).toBe("/b?q=report")
  })

  it("ignores an address that is not the active page", () => {
    const session = visit("/a", "/b")
    expect(rememberHref(session, "/a?q=1")).toBe(session)
  })
})

describe("parseSession", () => {
  it("round-trips a stored session", () => {
    const session = visit("/a", "/b")
    expect(parseSession(serializeSession(session))).toEqual(session)
  })

  it("starts fresh on bad JSON, a wrong version or nothing", () => {
    expect(parseSession("{nope")).toEqual(emptySession())
    expect(parseSession(JSON.stringify({ v: 2, tabs: [] }))).toEqual(emptySession())
    expect(parseSession(null)).toEqual(emptySession())
  })
})
