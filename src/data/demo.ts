/**
 * DEMO DATA. Every name, address and number here is invented, for layout
 * only. Replace these with your own data source.
 */

import type { Datum, ShellFile, Tone } from "@/shell"

/* ------------------------------------------------------------------------
 * Inbox (list + detail)
 * ---------------------------------------------------------------------- */

export type Message = {
  id: string
  from: string
  subject: string
  preview: string
  body: string
  unread: boolean
  label: string
  tone: Tone
  age: string
}

export const MESSAGES: Message[] = [
  {
    id: "m1",
    from: "Jordan Lee",
    subject: "Design review moved to Thursday",
    preview: "Can we keep the same agenda?",
    body: "The design review moved to Thursday at 10:00. Can we keep the same agenda? I will bring the updated landing page mockups.",
    unread: true,
    label: "Reply",
    tone: "accent",
    age: "12m",
  },
  {
    id: "m2",
    from: "Sam Rivera",
    subject: "Invoice ORD-1103 is due Dec 20",
    preview: "A reminder for the Lakeside Studio order.",
    body: "A reminder that invoice ORD-1103 for Lakeside Studio is due on December 20. Let me know if the customer asked for new terms.",
    unread: true,
    label: "Due soon",
    tone: "warning",
    age: "1h",
  },
  {
    id: "m3",
    from: "Quinn Parker",
    subject: "Q4 report draft",
    preview: "The draft is ready for your notes.",
    body: "The Q4 report draft is ready. I left two open questions in the summary section; everything else is final.",
    unread: true,
    label: "Review",
    tone: "accent",
    age: "3h",
  },
  {
    id: "m4",
    from: "Taylor Brooks",
    subject: "New customer: Summit Supply",
    preview: "Signed the annual plan this morning.",
    body: "Summit Supply signed the annual plan this morning. The onboarding call is booked for next Tuesday.",
    unread: false,
    label: "Done",
    tone: "success",
    age: "Mon",
  },
  {
    id: "m5",
    from: "Morgan Chen",
    subject: "Office closed on Friday",
    preview: "Facilities work on the second floor.",
    body: "The office is closed on Friday for facilities work on the second floor. Remote work as usual.",
    unread: false,
    label: "FYI",
    tone: "default",
    age: "Sun",
  },
]

/* ------------------------------------------------------------------------
 * Customers (table)
 * ---------------------------------------------------------------------- */

export type Customer = {
  id: string
  name: string
  company: string
  email: string
  plan: "Starter" | "Team" | "Business"
  status: "Active" | "Trial" | "Paused"
  mrr: number
  since: string
}

const FIRST = ["Avery", "Blake", "Casey", "Drew", "Emery", "Finley", "Gray", "Harper", "Jesse", "Kai", "Logan", "Micah"]
const LAST = ["Adams", "Baker", "Cole", "Diaz", "Ellis", "Foster", "Grant", "Hayes", "Irwin", "Jensen", "Klein", "Lopez"]
const COMPANIES = ["Blue Harbor Co.", "Summit Supply", "Lakeside Studio", "Northpeak Labs", "Cedar & Pine", "Brightline Media", "Orbit Freight", "Tidewater Goods"]
const PLANS: Customer["plan"][] = ["Starter", "Team", "Business"]
const STATUSES: Customer["status"][] = ["Active", "Active", "Trial", "Active", "Paused"]
const PRICE = { Starter: 49, Team: 199, Business: 890 }

export const CUSTOMERS: Customer[] = Array.from({ length: 36 }, (_, i) => {
  const first = FIRST[i % FIRST.length]!
  const last = LAST[(i * 5) % LAST.length]!
  const plan = PLANS[(i * 7) % PLANS.length]!
  const status = STATUSES[i % STATUSES.length]!
  const month = String((i % 12) + 1).padStart(2, "0")
  return {
    id: "c" + (i + 1),
    name: first + " " + last,
    company: COMPANIES[i % COMPANIES.length]!,
    email: (first + "." + last).toLowerCase() + "@example.com",
    plan,
    status,
    mrr: status === "Paused" ? 0 : PRICE[plan] * (1 + (i % 3)),
    since: 2024 + (i % 3) + "-" + month + "-01",
  }
})

export const STATUS_TONE: Record<Customer["status"], Tone> = {
  Active: "success",
  Trial: "accent",
  Paused: "default",
}

/* ------------------------------------------------------------------------
 * Documents (file tree)
 * ---------------------------------------------------------------------- */

export const FILES: ShellFile[] = [
  {
    id: "f-brand",
    name: "Brand",
    kind: "folder",
    children: [
      { id: "f-logo", name: "Logo.svg", kind: "file", size: 4_210, modifiedBy: "Jordan Lee" },
      { id: "f-guide", name: "Brand guide.pdf", kind: "file", size: 2_480_000, modifiedBy: "Jordan Lee" },
    ],
  },
  {
    id: "f-launch",
    name: "Spring launch",
    kind: "folder",
    children: [
      { id: "f-brief", name: "Launch brief.pdf", kind: "file", size: 812_000, modifiedBy: "Quinn Parker" },
      { id: "f-copy", name: "Landing page copy.docx", kind: "file", size: 248_320, modifiedBy: "Sam Rivera" },
      { id: "f-budget", name: "Budget.xlsx", kind: "file", size: 86_016, modifiedBy: "Taylor Brooks" },
      { id: "f-images", name: "Images", kind: "folder", children: [] },
    ],
  },
  {
    id: "f-finance",
    name: "Finance",
    kind: "folder",
    children: [
      { id: "f-q4", name: "Q4 report draft.docx", kind: "file", size: 154_000, modifiedBy: "Quinn Parker" },
      { id: "f-invoices", name: "Invoices.csv", kind: "file", size: 31_200, modifiedBy: "Sam Rivera" },
    ],
  },
  { id: "f-readme", name: "Read me.txt", kind: "file", size: 640, modifiedBy: "Alex Morgan" },
]

/* ------------------------------------------------------------------------
 * Analytics
 * ---------------------------------------------------------------------- */

export const SIGNUPS: Datum[] = [
  { label: "Jan", value: 42 }, { label: "Feb", value: 51 }, { label: "Mar", value: 48 },
  { label: "Apr", value: 63 }, { label: "May", value: 58 }, { label: "Jun", value: 71 },
  { label: "Jul", value: 66 }, { label: "Aug", value: 79 }, { label: "Sep", value: 84 },
  { label: "Oct", value: 77 }, { label: "Nov", value: 92 }, { label: "Dec", value: 88 },
]

export const REVENUE: Datum[] = [
  { label: "Q1 25", value: 41 }, { label: "Q2 25", value: 46 }, { label: "Q3 25", value: 52 },
  { label: "Q4 25", value: 55 }, { label: "Q1 26", value: 61 }, { label: "Q2 26", value: 68 },
  { label: "Q3 26", value: 74 }, { label: "Q4 26", value: 81 },
]

export const BY_PLAN: Datum[] = [
  { label: "Business", value: 14 },
  { label: "Team", value: 12 },
  { label: "Starter", value: 10 },
]

export const BY_CHANNEL: Datum[] = [
  { label: "Referral", value: 38 },
  { label: "Search", value: 27 },
  { label: "Events", value: 16 },
  { label: "Social", value: 11 },
  { label: "Partners", value: 8 },
]

/* ------------------------------------------------------------------------
 * Home
 * ---------------------------------------------------------------------- */

export const TODAY = [
  { time: "09:30", minutes: 15, title: "Team stand-up" },
  { time: "11:00", minutes: 45, title: "Design review" },
  { time: "14:00", minutes: 30, title: "Onboarding: Summit Supply" },
]
