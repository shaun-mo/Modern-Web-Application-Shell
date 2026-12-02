import { Upload } from "lucide-react"

import { FILES } from "@/data/demo"
import { COMING_LATER, PageHeader, ShellComingLater, ShellFileTree } from "@/shell"

export const metadata = { title: "Documents" }

/**
 * Panel mode (the default): one white container. The page's `PageHeader`
 * fills the panel's one header row: title on the left, actions on the right.
 */
export default function DocumentsPage() {
  return (
    <div className="p-3">
      <PageHeader
        title="Documents"
        actions={
          <ShellComingLater
            label="Upload"
            reason={COMING_LATER}
            className="button button--outline button--sm max-sm:min-h-11"
          >
            <Upload aria-hidden className="size-3.5" />
            Upload
          </ShellComingLater>
        }
      />
      <ShellFileTree items={FILES} label="Documents" />
    </div>
  )
}
