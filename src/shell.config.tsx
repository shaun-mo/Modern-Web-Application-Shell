import {
  Building2,
  ChartLine,
  Cpu,
  FileChartColumn,
  FolderOpen,
  Globe,
  House,
  Inbox,
  Plus,
  Users,
} from "lucide-react"

import { Logo } from "@/components/logo"
import { COMING_LATER, DEFAULT_ASSISTANT, type ShellConfig } from "@/shell"

/**
 * Everything this application tells the shell about itself. Change this
 * file to make the starter your product: name, logo, switcher, navigation,
 * user, assistant, home and settings.
 *
 * Placeholder values: "Acme" and the people below are invented.
 */

const PRODUCT_NAME = "Acme"

export const shellConfig: ShellConfig = {
  appName: PRODUCT_NAME,

  // Drawn in currentColor, about 14px tall, at the top left of the sidebar.
  logo: <Logo name={PRODUCT_NAME} />,

  // The application or organization switcher under the logo. Each entry has
  // a colored square mark. The colors are data, not theme. Point each
  // `href` at that workspace's address.
  switcher: {
    label: "Workspaces",
    currentId: "acme",
    entries: [
      {
        id: "acme",
        name: "Acme",
        description: "Main workspace",
        color: "#2563eb",
        icon: Building2,
        href: "/",
      },
      {
        id: "globex",
        name: "Globex",
        description: "Partner workspace",
        color: "#16a34a",
        icon: Globe,
        href: "/",
      },
      {
        id: "initech",
        name: "Initech",
        description: "Sandbox",
        color: "#e11d48",
        icon: Cpu,
        href: "/",
      },
    ],
  },

  // The sidebar navigation. A row's `frame` picks the layout of its pages:
  // none = one panel (tables, documents), "bare" = cards on the ground,
  // "custom" = the page lays out its own containers (list + detail).
  nav: [
    {
      items: [
        { label: "Home", href: "/", icon: <House />, exact: true },
        {
          label: "Inbox",
          href: "/inbox",
          icon: <Inbox />,
          count: 3,
          dot: { tone: "accent", label: "Unread" },
          frame: "custom",
        },
        { label: "Customers", href: "/customers", icon: <Users /> },
      ],
      action: { label: "New project", icon: <Plus />, disabledReason: COMING_LATER },
    },
    {
      label: "Workspace",
      items: [
        { label: "Documents", href: "/documents", icon: <FolderOpen /> },
        { label: "Reports", href: "/reports", icon: <FileChartColumn /> },
      ],
    },
    {
      label: "Insight",
      items: [
        { label: "Analytics", href: "/analytics", icon: <ChartLine />, frame: "bare" },
      ],
    },
  ],

  // The signed-in person. Replace with your auth provider's user.
  user: { name: "Alex Morgan", email: "alex.morgan@example.com", initials: "AM" },

  // The right-hand assistant panel. `false` hides it. Pass `body` and
  // `composer` to plug in a real chat (see docs/using-the-shell.md).
  assistant: DEFAULT_ASSISTANT,

  // Home is bare by default (cards on the ground).
  home: "/",

  // Turns on the cog, the account menu's Settings item and Settings mode.
  settingsHref: "/settings",
}
