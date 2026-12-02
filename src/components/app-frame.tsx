"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

import { Shell } from "@/shell"
import { shellConfig } from "@/shell.config"

/**
 * The application inside the shell. The shell does not depend on a router,
 * so this frame hands it Next.js's `Link`, `router.push` and the current
 * path. Everything else comes from `src/shell.config.tsx`.
 */
export function AppFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  return (
    <Shell {...shellConfig} pathname={pathname} Link={Link} navigate={router.push}>
      {children}
    </Shell>
  )
}
