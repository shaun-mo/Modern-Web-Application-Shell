import { BY_CHANNEL, BY_PLAN, REVENUE, SIGNUPS } from "@/data/demo"
import {
  BarChart,
  BarList,
  ChartCard,
  LineChart,
  Page,
  PageHeader,
  StatTile,
} from "@/shell"

export const metadata = { title: "Analytics" }

/**
 * Bare mode (`frame: "bare"` on the nav row): each stat and each chart is
 * its own card on the ground. Titles only; chart legends stay.
 */
export default function AnalyticsPage() {
  return (
    <Page>
      <PageHeader title="Analytics" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Signups" value="820" change="+18%" />
        <StatTile label="Revenue" value="$81K" change="+10%" />
        <StatTile label="Churn" value="2.1%" change="-0.4 pts" good />
        <StatTile label="Support tickets" value="146" change="+12" good={false} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Signups">
          <BarChart data={SIGNUPS} label="Signups per month" />
        </ChartCard>
        <ChartCard title="Revenue">
          <LineChart data={REVENUE} unit="K" label="Revenue per quarter, thousands of dollars" />
        </ChartCard>
        <ChartCard title="Customers by plan">
          <BarList data={BY_PLAN} label="Customers by plan" />
        </ChartCard>
        <ChartCard title="Signups by channel">
          <BarList data={BY_CHANNEL} unit="%" label="Signups by channel, percent" />
        </ChartCard>
      </div>
    </Page>
  )
}
