"use client"

import * as React from "react"

import {
  parseSession,
  serializeSession,
  type ShellSession,
} from "../lib/shell-session"

/**
 * The `Shell`'s tabs and history, kept in `sessionStorage` under
 * `app-shell.v1:<key>`.
 *
 * The server knows nothing about it, so the server snapshot is `null` and
 * the strip renders one tab for the current page until the browser has
 * read the stored value. If storage fails (private mode, a full quota) the
 * value lives in memory for the visit and nothing throws.
 */

const PREFIX = "app-shell.v1:"

const memory = new Map<string, ShellSession>()
const listeners = new Set<() => void>()

function storageKey(key: string) {
  return PREFIX + key
}

export function readShellSession(key: string): ShellSession {
  const cached = memory.get(key)
  if (cached) return cached
  let raw: string | null = null
  try {
    raw = window.sessionStorage.getItem(storageKey(key))
  } catch {
    raw = null
  }
  const session = parseSession(raw)
  memory.set(key, session)
  return session
}

export function writeShellSession(key: string, session: ShellSession) {
  if (memory.get(key) === session) return
  memory.set(key, session)
  try {
    window.sessionStorage.setItem(storageKey(key), serializeSession(session))
  } catch {
    // Memory only for this visit.
  }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useShellSession(key: string): ShellSession | null {
  const getSnapshot = React.useCallback(() => readShellSession(key), [key])
  return React.useSyncExternalStore(subscribe, getSnapshot, () => null)
}
