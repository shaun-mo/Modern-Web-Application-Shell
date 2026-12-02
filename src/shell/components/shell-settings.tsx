"use client"

import * as React from "react"

import { Radio, RadioGroup } from "@heroui/react"
import { useTheme } from "next-themes"

import {
  ShellSettingsGroup,
  ShellSettingsLayout,
} from "./shell-layouts"
import { useMounted } from "./shell-context"

/**
 * The shared Settings screen. Today it holds Appearance: light or dark.
 * There is no "System" choice: the shell ignores the device's setting.
 */
function ShellSettingsScreen() {
  const { resolvedTheme, setTheme } = useTheme()
  // The stored theme is unknown on the server, so the choice waits for mount.
  const mounted = useMounted()
  const value = mounted ? (resolvedTheme === "dark" ? "dark" : "light") : null

  return (
    <ShellSettingsLayout title="Appearance">
      <ShellSettingsGroup title="Theme">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex min-w-0 flex-col">
            <span id="shell-theme-label" className="text-foreground text-[13px] font-medium">
              Theme
            </span>
          </div>
          <RadioGroup
            aria-labelledby="shell-theme-label"
            orientation="horizontal"
            // The on-surface style: the empty circle shows on the white card.
            variant="secondary"
            value={value}
            onChange={(next) => setTheme(next)}
            className="flex flex-row gap-4"
          >
            {[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ].map((option) => (
              <Radio key={option.value} value={option.value} className="max-sm:min-h-11">
                <Radio.Content className="text-[13px]">
                  <Radio.Control>
                    <Radio.Indicator />
                  </Radio.Control>
                  {option.label}
                </Radio.Content>
              </Radio>
            ))}
          </RadioGroup>
        </div>
      </ShellSettingsGroup>
    </ShellSettingsLayout>
  )
}

export { ShellSettingsScreen }
