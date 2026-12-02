import { FileChartColumn } from "lucide-react"

import { SectionPlaceholder } from "@/shell"

export const metadata = { title: "Reports" }

/**
 * An empty section: a full-size dashed empty state with a primary and a
 * secondary button that lead somewhere real (Home and the next section).
 */
export default function ReportsPage() {
  return <SectionPlaceholder title="Reports" icon={<FileChartColumn />} />
}
