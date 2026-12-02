import { ShellSettingsScreen } from "@/shell"

export const metadata = { title: "Settings" }

/**
 * Settings mode (`settingsHref` in the config): the sidebar swaps to a
 * "< Settings" back row and the Settings nav; the content is a centered
 * column of grouped cards. This screen holds Appearance (light or dark).
 */
export default function SettingsPage() {
  return <ShellSettingsScreen />
}
