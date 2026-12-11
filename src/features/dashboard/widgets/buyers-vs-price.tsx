import { useMemo, useRef, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router"
import {
  CartesianGrid,
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
} from "recharts"

import { MemberName } from "@/components/member-name"
import { Button } from "@/components/ui/button"
import { ChartContainer, type ChartConfig } from "@/components/ui/chart"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { avatarUri } from "@/lib/avatar"
import { formatBtc, formatLkr, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

import {
  BUYERS_PERIODS,
  BUYERS_PERIOD_LABEL,
  BUYERS_PERIOD_SUB,
  buyersVsPriceQueryOptions,
  type BuyerPoint,
  type BuyersPeriod,
  type BuyersVsPrice,
  type TopBuyer,
} from "../api/buyers"
import { useBuyersFilters } from "../hooks/use-buyers-filters"

const chartConfig = {
  lkr: { label: "BTC / LKR", color: "var(--primary)" },
} satisfies ChartConfig

const TZ = "Asia/Colombo"
const SHOWN_TOP = 5
const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})

/** Axis labels: clock times for a day or two, dates beyond (Sri Lanka time) */
function tickFormatter(spanMs: number) {
  const opts: Intl.DateTimeFormatOptions =
    spanMs <= 2 * 864e5
      ? { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }
      : spanMs <= 120 * 864e5
        ? { timeZone: TZ, day: "numeric", month: "short" }
        : { timeZone: TZ, month: "short", year: "2-digit" }
  return (t: number) => new Date(t).toLocaleString("en-GB", opts)
}

const whenFmt = (t: number) =>
  new Date(t).toLocaleString("en-GB", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })

/** A buy as plotted: `lkr` is the price (the y axis' key), `amount` what was bought */
type PlotBuy = Omit<BuyerPoint, "lkr"> & { lkr: number; amount: number }

const radius = (lkr: number) => Math.min(22, 7 + Math.sqrt(lkr / 1000) * 0.9)

function Sprout({ seed, className }: { seed: string; className?: string }) {
  const uri = avatarUri(seed)
  return uri ? (
    <img
      src={uri}
      alt=""
      className={cn("size-7 shrink-0 rounded-full", className)}
    />
  ) : (
    <span className={cn("size-7 shrink-0 rounded-full bg-muted", className)} />
  )
}

/** A buy: the member's sprout on the price line, sized by LKR */
/** x / y are already clamped inside the chart box */
type Hover = { buy: PlotBuy; x: number; y: number } | null
type OnHover = (
  buy: PlotBuy | null,
  el?: Element,
  at?: { x: number; y: number }
) => void

function BuyShape(props: {
  cx?: number
  cy?: number
  payload?: PlotBuy
  active?: PlotBuy | null
  onHover: OnHover
}) {
  const { cx, cy, payload, active, onHover } = props
  if (cx == null || cy == null || !payload) return <g />
  const r = radius(payload.amount)
  const uri = avatarUri(payload.avatarSeed)
  const id = `buy-${payload.memberId}-${payload.t}`
  // By key, not identity: a refetch hands the chart new objects
  const hot = active?.memberId === payload.memberId && active.t === payload.t
  return (
    <g
      tabIndex={0}
      className="cursor-pointer outline-none"
      onMouseEnter={(e) =>
        onHover(payload, e.currentTarget, { x: e.clientX, y: e.clientY })
      }
      onMouseMove={(e) =>
        onHover(payload, e.currentTarget, { x: e.clientX, y: e.clientY })
      }
      onMouseLeave={() => onHover(null)}
      onFocus={(e) => onHover(payload, e.currentTarget)}
      onBlur={() => onHover(null)}
    >
      {hot && (
        <circle
          cx={cx}
          cy={cy}
          r={r + 5}
          fill="var(--primary)"
          opacity={0.15}
        />
      )}
      <clipPath id={id}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      {uri ? (
        <image
          href={uri}
          x={cx - r}
          y={cy - r}
          width={r * 2}
          height={r * 2}
          clipPath={`url(#${id})`}
        />
      ) : (
        <circle cx={cx} cy={cy} r={r} fill="var(--muted)" />
      )}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="var(--card)"
        strokeWidth={2}
      />
    </g>
  )
}

/** Hover card: who bought, how much and at what price */
function BuyTooltip({ buy }: { buy: PlotBuy }) {
  const rows: [string, string][] = [
    ["Bought", formatLkr(buy.amount)],
    ["Sats", formatNumber(buy.sats)],
    ["At price", formatLkr(buy.lkr)],
    ["When", whenFmt(buy.t)],
  ]
  if (buy.count > 1) rows.push(["Buys", String(buy.count)])
  return (
    <div className="w-52 rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <div className="mb-1.5 flex items-center gap-2 text-sm font-medium">
        <Sprout seed={buy.avatarSeed} className="size-5" />
        <MemberName className="truncate">{buy.handle}</MemberName>
      </div>
      {rows.map(([k, v]) => (
        <div
          key={k}
          className="flex justify-between py-px text-muted-foreground"
        >
          <span>{k}</span>
          <span className="font-medium text-foreground tabular-nums">{v}</span>
        </div>
      ))}
    </div>
  )
}

function Chart({ data }: { data: BuyersVsPrice }) {
  const box = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<Hover>(null)
  const onHover: OnHover = (buy, el, at) => {
    if (!buy || !el || !box.current) return setHover(null)
    const wrap = box.current.getBoundingClientRect()
    // Mouse position, or the avatar's centre when reached by keyboard
    const r = el.getBoundingClientRect()
    const x = (at?.x ?? r.left + r.width / 2) - wrap.left
    const y = (at?.y ?? r.top + r.height / 2) - wrap.top
    setHover({
      buy,
      x: Math.min(x + 14, Math.max(0, wrap.width - 216)),
      y: Math.max(0, y - 150),
    })
  }
  const prices = [
    ...data.price.map((p) => p.lkr),
    ...data.buys.map((b) => b.priceLkr),
  ].filter(Boolean)
  const lo = Math.min(...prices)
  const hi = Math.max(...prices)
  const pad = (hi - lo) * 0.08 || hi * 0.02
  const plotted = useMemo<PlotBuy[]>(
    () =>
      data.buys.map((b) => ({
        ...b,
        amount: b.lkr,
        lkr: b.priceLkr,
      })),
    [data.buys]
  )
  const start = Math.min(data.from, data.price[0]?.t ?? data.from)
  const end = Math.max(data.price.at(-1)?.t ?? data.to, data.to)
  return (
    <div ref={box} className="relative">
      <ChartContainer
        config={chartConfig}
        className="aspect-auto h-[300px] w-full sm:h-[360px]"
      >
        <ComposedChart
          data={data.price}
          margin={{ top: 16, right: 16, left: 0, bottom: 0 }}
        >
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="t"
            domain={[start, end]}
            scale="time"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={48}
            tickFormatter={tickFormatter(end - start)}
          />
          <YAxis
            type="number"
            dataKey="lkr"
            domain={[Math.floor(lo - pad), Math.ceil(hi + pad)]}
            tickLine={false}
            axisLine={false}
            width={48}
            tickFormatter={(v: number) => compact.format(v)}
          />
          <Line
            dataKey="lkr"
            type="monotone"
            stroke="var(--color-lkr)"
            strokeWidth={2}
            dot={false}
            activeDot={false}
            style={{ pointerEvents: "none" }}
            isAnimationActive={false}
          />
          <Scatter
            data={plotted}
            dataKey="lkr"
            xAxisId={0}
            shape={(p: object) => (
              <BuyShape {...p} active={hover?.buy ?? null} onHover={onHover} />
            )}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ChartContainer>
      {hover && (
        <div
          className="pointer-events-none absolute z-10"
          style={{ left: hover.x, top: hover.y }}
        >
          <BuyTooltip buy={hover.buy} />
        </div>
      )}
    </div>
  )
}

function TopBuyers({ top, total }: { top: TopBuyer[]; total: number }) {
  const [all, setAll] = useState(false)
  const rows = all ? top : top.slice(0, SHOWN_TOP)
  return (
    <div className="@3xl:border-l @3xl:pl-6">
      <div className="mb-2 text-sm font-medium">Top buyers</div>
      <ul className={cn(all && "max-h-[320px] overflow-y-auto")}>
        {rows.map((b) => (
          <li key={b.memberId} className="border-b last:border-0">
            {/* Opens the member, with their profit */}
            <Link
              to={`/members?q=${encodeURIComponent(b.memberId)}&member=${encodeURIComponent(b.memberId)}`}
              className="-mx-2 grid grid-cols-[28px_1fr_auto] items-center gap-x-3 rounded-md px-2 py-2 transition-colors outline-none hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Sprout seed={b.avatarSeed} className="row-span-2" />
              <MemberName className="truncate text-sm font-medium">
                {b.handle}
              </MemberName>
              <span className="text-sm font-semibold tabular-nums">
                {formatLkr(b.lkr)}
              </span>
              <span className="col-span-2 text-xs text-muted-foreground">
                {b.buys} {b.buys === 1 ? "buy" : "buys"} · {formatBtc(b.sats)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {total > SHOWN_TOP && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 -ml-2"
          onClick={() => setAll((v) => !v)}
        >
          {all
            ? "Show fewer"
            : `View all ${formatNumber(Math.min(total, top.length))} buyers`}
        </Button>
      )}
    </div>
  )
}

function description(data: BuyersVsPrice, period: BuyersPeriod) {
  const { stats } = data
  if (stats.buys === 0) return `No buys ${BUYERS_PERIOD_SUB[period]}`
  const change =
    stats.priceChangePct == null
      ? ""
      : ` · price ${stats.priceChangePct > 0 ? "+" : stats.priceChangePct < 0 ? "−" : ""}${Math.abs(stats.priceChangePct)}%`
  return `${formatNumber(stats.members)} ${stats.members === 1 ? "member" : "members"} bought ${formatLkr(stats.lkr)} (${formatBtc(stats.sats)}) ${BUYERS_PERIOD_SUB[period]}${change}`
}

export function BuyersVsPriceWidget() {
  const { period, setPeriod, oneTimeOnly, setOneTimeOnly } = useBuyersFilters()
  const { data, isPending, isError, error } = useQuery(
    buyersVsPriceQueryOptions(period, oneTimeOnly)
  )
  // Price history only starts when the rate log did; say so on the long views
  const historyNote =
    data && data.price.length > 0 && data.price[0].t - data.from > 2 * 864e5
      ? `Price history starts ${whenFmt(data.price[0].t)}.`
      : null

  return (
    <div className="@container flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          {data ? description(data, period) : "Who bought, and at what price"}
          {historyNote ? ` · ${historyNote}` : ""}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <ToggleGroup
            multiple={false}
            value={[period]}
            onValueChange={(value) => {
              const next = value[0] as BuyersPeriod | undefined
              if (next && BUYERS_PERIODS.includes(next)) void setPeriod(next)
            }}
            variant="outline"
            size="sm"
            className="max-w-full overflow-x-auto"
          >
            {BUYERS_PERIODS.map((p) => (
              <ToggleGroupItem key={p} value={p}>
                {BUYERS_PERIOD_LABEL[p]}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Label className="gap-2 text-sm font-normal text-muted-foreground">
            <Checkbox
              checked={oneTimeOnly}
              onCheckedChange={(v) => void setOneTimeOnly(v === true)}
            />
            One-time only
          </Label>
        </div>
      </div>
      {isPending ? (
        <Skeleton className="h-[360px] w-full" />
      ) : isError ? (
        <p className="text-sm text-destructive">
          Couldn&apos;t load buyers: {error.message}
        </p>
      ) : data.price.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">
          No price history in this period yet.
        </p>
      ) : (
        <div className="grid gap-6 @3xl:grid-cols-[1fr_260px]">
          <div>
            <Chart data={data} />
            <p className="mt-2 text-xs text-muted-foreground">
              Avatar size = LKR bought · Hover a buy for who and how much ·
              Click a top buyer for their profit
            </p>
          </div>
          {data.top.length > 0 ? (
            <TopBuyers top={data.top} total={data.stats.members} />
          ) : (
            <p className="text-sm text-muted-foreground">
              No buys in this period.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
