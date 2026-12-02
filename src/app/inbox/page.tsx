import { Suspense } from "react"

import { InboxSplit } from "@/components/inbox-split"

export const metadata = { title: "Inbox" }

/** List + detail. The open message lives in the address (`?m=2`). */
export default function InboxPage() {
  return (
    <Suspense fallback={null}>
      <InboxSplit />
    </Suspense>
  )
}
