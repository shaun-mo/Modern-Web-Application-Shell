"use client"

import * as React from "react"

import { BarChart as ProBarChart } from "@heroui-pro/react/bar-chart"
import { ChartTooltip } from "@heroui-pro/react/chart-tooltip"
import { KPI } from "@heroui-pro/react/kpi"
import { LineChart as ProLineChart } from "@heroui-pro/react/line-chart"
import { TrendChip } from "@heroui-pro/react/trend-chip"
import { Widget } from "@heroui-pro/react/widget"

import { cn } from "../lib/cn"

/**
 * Analytics parts, on HeroUI Pro (KPI, Widget, BarChart, LineChart).
 *
 * The analytics rule: an analytics page is bare (cards on the ground). Each
 * stat is its own KPI card; each chart is its own Widget card with a title
 * and a legend. One series per chart, in the accent color; one axis; every
 * mark answers the pointer; each chart carries a hidden table of its numbers
 * for screen readers. Titles only: no subtitle line.
 */

type Datum = { label: string; value: number }

const SERIES = "var(--accent)"

const fmt = (value: number, unit = "") =>
  value.toLocaleString("en-US") + (unit ? " " + unit : "")

function DataTable({
  caption,
  data,
  unit,
}: {
  caption: string
  data: Datum[]
  unit?: string
}) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <tbody>
        {data.map((d) => (
          <tr key={d.label}>
            <th scope="row">{d.label}</th>
            <td>{fmt(d.value, unit)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

type LegendEntry = { label: string; color?: string }

/**
 * The card a chart sits in: a Pro Widget with a title and a legend. Without
 * `legend`, the one series is named after the chart.
 */
function ChartCard({
  title,
  legend,
  className,
  children,
}: {
  title: string
  legend?: LegendEntry[]
  className?: string
  children: React.ReactNode
}) {
  const entries = legend ?? [{ label: title }]
  return (
    <Widget aria-label={title} className={cn("min-w-0", className)}>
      <Widget.Header className="flex-wrap gap-x-3 gap-y-1">
        <div className="flex min-w-0 flex-col">
          <Widget.Title>{title}</Widget.Title>
        </div>
        <Widget.Legend>
          {entries.map((entry) => (
            <Widget.LegendItem key={entry.label} color={entry.color ?? SERIES}>
              {entry.label}
            </Widget.LegendItem>
          ))}
        </Widget.Legend>
      </Widget.Header>
      <Widget.Content>{children}</Widget.Content>
    </Widget>
  )
}

/** One headline number, as a Pro KPI card. */
function StatTile({
  label,
  value,
  change,
  good = true,
}: {
  label: string
  value: string
  /** For example "+12% vs last month". The sign gives the arrow. */
  change?: string
  /** Whether the change is good news. A rise is not always good. */
  good?: boolean
}) {
  const falling = change?.trim().startsWith("-") ?? false
  return (
    <KPI aria-label={label} className="min-w-0">
      <KPI.Header>
        <KPI.Title>{label}</KPI.Title>
      </KPI.Header>
      <KPI.Content>
        <dd className="text-foreground text-2xl leading-8 font-semibold tracking-[-0.02em] tabular-nums">
          {value}
        </dd>
        {change ? (
          // The color says good or bad news; the arrow says up or down.
          <KPI.Trend trend={good ? "up" : "down"}>
            <TrendChip.Indicator>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d={falling ? "M12 5v14M5 12l7 7 7-7" : "M12 19V5M5 12l7-7 7 7"} />
              </svg>
            </TrendChip.Indicator>
            {change}
          </KPI.Trend>
        ) : null}
      </KPI.Content>
    </KPI>
  )
}

function SeriesTooltip({
  active,
  label,
  value,
  unit,
  name,
}: {
  active?: boolean
  label?: string
  value?: number
  unit?: string
  name: string
}) {
  if (!active || value == null) return null
  return (
    <ChartTooltip>
      <ChartTooltip.Header>{label}</ChartTooltip.Header>
      <ChartTooltip.Item>
        <ChartTooltip.Indicator color={SERIES} />
        <ChartTooltip.Label>{name}</ChartTooltip.Label>
        <ChartTooltip.Value>{fmt(value, unit)}</ChartTooltip.Value>
      </ChartTooltip.Item>
    </ChartTooltip>
  )
}

type TooltipArgs = {
  active?: boolean
  label?: string | number
  payload?: ReadonlyArray<{ value?: unknown }>
}

function tooltipFor(name: string, unit?: string) {
  return function Content({ active, label, payload }: TooltipArgs) {
    const raw = payload?.[0]?.value
    return (
      <SeriesTooltip
        active={active}
        label={label == null ? undefined : String(label)}
        value={typeof raw === "number" ? raw : undefined}
        unit={unit}
        name={name}
      />
    )
  }
}

/** Vertical bars: one value per category or per period. */
function BarChart({
  data,
  unit,
  label,
}: {
  data: Datum[]
  unit?: string
  /** What the chart shows, for screen readers and the tooltip. */
  label: string
}) {
  const Content = React.useMemo(() => tooltipFor(label, unit), [label, unit])
  return (
    <div role="img" aria-label={label} className="min-w-0">
      <ProBarChart data={data} height={220}>
        <ProBarChart.Grid vertical={false} />
        <ProBarChart.XAxis dataKey="label" tickMargin={8} />
        <ProBarChart.YAxis width={36} />
        <ProBarChart.Bar
          dataKey="value"
          name={label}
          fill={SERIES}
          radius={[4, 4, 0, 0]}
          maxBarSize={36}
        />
        <ProBarChart.Tooltip cursor={false} content={Content} />
      </ProBarChart>
      <DataTable caption={label} data={data} unit={unit} />
    </div>
  )
}

/** A line over time, with a dot under the pointer. */
function LineChart({
  data,
  unit,
  label,
}: {
  data: Datum[]
  unit?: string
  label: string
}) {
  const Content = React.useMemo(() => tooltipFor(label, unit), [label, unit])
  return (
    <div role="img" aria-label={label} className="min-w-0">
      <ProLineChart data={data} height={220}>
        <ProLineChart.Grid vertical={false} />
        <ProLineChart.XAxis dataKey="label" tickMargin={8} minTickGap={16} />
        <ProLineChart.YAxis width={36} />
        <ProLineChart.Line
          dataKey="value"
          name={label}
          stroke={SERIES}
          strokeWidth={2}
          dot={false}
          type="monotone"
        />
        <ProLineChart.Tooltip content={Content} />
      </ProLineChart>
      <DataTable caption={label} data={data} unit={unit} />
    </div>
  )
}

/** A ranked list with a bar per row. Use it for long category names. */
function BarList({
  data,
  unit,
  label,
}: {
  data: Datum[]
  unit?: string
  label: string
}) {
  const max = Math.max(...data.map((d) => d.value))
  return (
    <ul aria-label={label} className="flex flex-col gap-2.5">
      {data.map((d) => (
        <li key={d.label} className="group/row flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-foreground min-w-0 truncate text-[12.5px]">
              {d.label}
            </span>
            <span className="text-muted shrink-0 text-[12px] tabular-nums">
              {fmt(d.value, unit)}
            </span>
          </div>
          <div className="bg-default h-1.5 overflow-hidden rounded-full">
            <div
              style={{ width: (d.value / max) * 100 + "%" }}
              className="bg-accent h-full rounded-full opacity-80 transition-opacity group-hover/row:opacity-100"
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export { BarChart, BarList, ChartCard, LineChart, StatTile }
export type { Datum, LegendEntry }
