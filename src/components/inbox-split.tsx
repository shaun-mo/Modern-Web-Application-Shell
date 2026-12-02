"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Archive } from "lucide-react"

import { MESSAGES } from "@/data/demo"
import {
  ShellComingLater,
  ShellEmptyDetail,
  ShellPanel,
  ShellPanelHeader,
  ShellSplit,
  StatusPill,
  COMING_LATER,
  cn,
} from "@/shell"

const ICON_BUTTON =
  "text-muted hover:text-foreground inline-flex size-6 items-center justify-center rounded-md outline-none hover:bg-default/60 focus-visible:ring-2 focus-visible:ring-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-50 max-sm:min-h-11 max-sm:min-w-11 [&_svg]:size-3.5"

/**
 * The Inbox: a list column beside a detail panel, the shell's list + detail
 * layout. The list shows a title only; the detail shows a breadcrumb back
 * to the list and a position counter.
 *
 * The open message lives in the address (`?m=2`, 1-based), so a reload or a
 * shared link shows the same message.
 */
export function InboxSplit() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const total = MESSAGES.length
  const raw = Number(params.get("m"))
  const index = Number.isInteger(raw) && raw >= 1 && raw <= total ? raw : null
  const selected = index ? MESSAGES[index - 1] : undefined

  const open = (next: number | null) => {
    const query = new URLSearchParams(params.toString())
    if (next) query.set("m", String(next))
    else query.delete("m")
    const search = query.toString()
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false })
  }

  const list = (
    <ShellPanel header={<ShellPanelHeader title="Inbox" inset="list" />}>
      <ul aria-label="Messages" className="flex flex-col gap-0.5 p-[7px]">
        {MESSAGES.map((message, i) => {
          const isOpen = index === i + 1
          return (
            <li key={message.id}>
              <button
                type="button"
                aria-current={isOpen ? "true" : undefined}
                onClick={() => open(i + 1)}
                className={cn(
                  "flex w-full flex-col gap-0.5 rounded-[10px] px-2.5 py-2 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-focus",
                  isOpen ? "bg-default/50" : "hover:bg-default/40",
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      message.unread ? "bg-accent" : "bg-transparent",
                    )}
                  >
                    {message.unread ? <span className="sr-only">Unread</span> : null}
                  </span>
                  <span className="text-foreground min-w-0 flex-1 truncate text-[11px] font-medium">
                    {message.from}
                  </span>
                  <span className="text-muted shrink-0 text-[11px] tabular-nums">
                    {message.age}
                  </span>
                </span>
                <span className="text-foreground truncate pl-3.5 text-[13px] font-medium">
                  {message.subject}
                </span>
                <span className="text-muted truncate pl-3.5 text-xs">{message.preview}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </ShellPanel>
  )

  const detail = selected ? (
    <ShellPanel
      header={
        <ShellPanelHeader
          crumbs={[{ label: "Inbox", href: pathname }, { label: selected.from }]}
          onBack={() => open(null)}
          position={{
            index: index!,
            total,
            onPrev: () => open(Math.max(1, index! - 1)),
            onNext: () => open(Math.min(total, index! + 1)),
          }}
          actions={
            <ShellComingLater label="Archive" reason={COMING_LATER} className={ICON_BUTTON}>
              <Archive aria-hidden />
            </ShellComingLater>
          }
        />
      }
    >
      <article className="mx-auto flex w-full max-w-[555px] flex-col gap-3 px-5 py-6">
        <h1 className="text-foreground text-lg font-semibold tracking-[-0.01em]">
          {selected.subject}
        </h1>
        <p className="text-muted text-[13px]">
          From <span className="text-foreground font-medium">{selected.from}</span>
          {" · "}
          {selected.age} ago
        </p>
        <div className="flex">
          <StatusPill tone={selected.tone}>{selected.label}</StatusPill>
        </div>
        <p className="text-foreground text-[14px] leading-6">{selected.body}</p>
      </article>
    </ShellPanel>
  ) : (
    <ShellPanel>
      <ShellEmptyDetail
        title="Select a message"
        description="Choose a message on the left to read it here."
        primary={{ label: "Open the newest message", href: pathname + "?m=1" }}
        secondary={{ label: "Go to Home", href: "/" }}
      />
    </ShellPanel>
  )

  return <ShellSplit list={list} detail={detail} showDetail={!!selected} />
}
