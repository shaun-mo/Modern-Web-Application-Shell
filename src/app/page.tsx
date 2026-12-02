import Link from "next/link"

import { CUSTOMERS, MESSAGES, STATUS_TONE, TODAY } from "@/data/demo"
import {
  HomeGrid,
  ListCard,
  ListRow,
  Page,
  PageHeader,
  StatTile,
  StatusPill,
  cn,
} from "@/shell"

/** Home: bare mode. Each card is its own white container on the ground. */
export default function HomePage() {
  const unread = MESSAGES.filter((m) => m.unread)
  return (
    <Page>
      <PageHeader title="Home" />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatTile label="Active customers" value="27" change="+4" />
        <StatTile label="Monthly revenue" value="$18.4K" change="+9%" />
        <StatTile label="Open invoices" value="6" change="-2" />
      </div>
      <HomeGrid
        aside={
          <ListCard title="Today" count={TODAY.length}>
            {TODAY.map((meeting) => (
              // The side column is narrow: a name and a time only.
              <ListRow key={meeting.time} name={meeting.title} tail={meeting.time} />
            ))}
          </ListCard>
        }
      >
        <ListCard
          title="Needs you"
          count={unread.length}
          action={
            <Link href="/inbox" className="hover:text-foreground rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-focus">
              Open Inbox
            </Link>
          }
        >
          {MESSAGES.slice(0, 4).map((message) => (
            <ListRow
              key={message.id}
              lead={
                <span
                  aria-label={message.unread ? "Unread" : "Read"}
                  className={cn(
                    "size-2 rounded-full",
                    message.unread ? "bg-accent" : "border-foreground/15 border",
                  )}
                />
              }
              name={message.from}
              detail={message.subject}
              strong={message.unread}
              pill={<StatusPill tone={message.tone}>{message.label}</StatusPill>}
              tail={message.age}
            />
          ))}
        </ListCard>
        <ListCard title="Newest customers" count={4}>
          {CUSTOMERS.slice(0, 4).map((customer) => (
            <ListRow
              key={customer.id}
              name={customer.name}
              detail={customer.company}
              pill={<StatusPill tone={STATUS_TONE[customer.status]}>{customer.status}</StatusPill>}
              tail={customer.plan}
            />
          ))}
        </ListCard>
      </HomeGrid>
    </Page>
  )
}
