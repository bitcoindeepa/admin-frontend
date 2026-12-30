import { Skeleton } from "@/components/ui/skeleton"
import { formatBtc, formatLkr, formatNumber } from "@/lib/format"
import { cn } from "@/lib/utils"

import { useLiquidity } from "../hooks/use-liquidity"
import type { LiquidityPlan, LiquidityStatus, LiquidityWallet } from "../types"
import { WidgetError } from "./widget-error"

const sats = (value: number) => `${formatNumber(value)} sats`
const lkr = (value: string | null) =>
  value === null ? null : formatLkr(Number(value))

const STATUS: Record<
  LiquidityStatus,
  { label: string; badge: string; bar: string }
> = {
  ok: {
    label: "Healthy",
    badge:
      "border-green-600/30 bg-green-600/10 text-green-800 dark:text-green-300",
    bar: "bg-green-600",
  },
  low: {
    label: "Low, top up soon",
    badge:
      "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
    bar: "bg-amber-500",
  },
  critical: {
    label: "Top up now",
    badge: "border-red-600/40 bg-red-600/10 text-red-700 dark:text-red-400",
    bar: "bg-red-600",
  },
}

/**
 * Bitcoin Deepa's own wallets: the DCA hot wallet that pays out every buy and
 * DCA payment, and the Ceylon Cash multisig it's topped up from. Says when the
 * DCA wallet runs low and how much to send it.
 */
export function LiquidityWidget() {
  const { data, isPending, error, dataUpdatedAt } = useLiquidity()

  if (error) return <WidgetError error={error} />
  if (isPending) return <Skeleton className="h-56 w-full" />

  const dca = data.wallets.find((w) => w.key === "dca")
  const reserves = data.wallets.filter((w) => w.key !== "dca")

  return (
    <div className="@container flex flex-1 flex-col gap-4">
      <div className="grid gap-4 @lg:grid-cols-[3fr_2fr]">
        {dca && <DcaWallet wallet={dca} plan={data.dca} />}
        <div className="flex flex-col gap-3">
          {data.dca && <TopUp plan={data.dca} reserves={reserves} />}
          {reserves.map((w) => (
            <WalletRow key={w.key} wallet={w} />
          ))}
        </div>
      </div>
      <p className="mt-auto text-xs text-muted-foreground">
        Updated{" "}
        {new Date(dataUpdatedAt).toLocaleTimeString("en-GB", {
          timeZone: "Asia/Colombo",
          hour: "2-digit",
          minute: "2-digit",
        })}
        , every minute
        {data.dca &&
          ` · Low below what's owed + ${data.dca.lowDays} days of payouts; top-ups fill it to ${data.dca.targetDays} days`}
      </p>
    </div>
  )
}

function Unavailable({ wallet }: { wallet: LiquidityWallet }) {
  return (
    <p className="rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
      {wallet.configured
        ? `Couldn't read the balance: ${wallet.error ?? "no answer from the bot"}`
        : `Not set up: ${wallet.error ?? "no Telegram ID on the backend"}`}
    </p>
  )
}

function DcaWallet({
  wallet,
  plan,
}: {
  wallet: LiquidityWallet
  plan: LiquidityPlan | null
}) {
  const status = plan ? STATUS[plan.status] : null
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium">{wallet.label}</h3>
          <p className="text-xs text-muted-foreground">{wallet.description}</p>
        </div>
        {status && (
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 text-xs font-medium",
              status.badge
            )}
          >
            {status.label}
          </span>
        )}
      </div>

      {!wallet.ok || wallet.availableSats === null ? (
        <Unavailable wallet={wallet} />
      ) : (
        <>
          <div>
            <div className="text-2xl font-semibold tracking-tight tabular-nums">
              {sats(wallet.availableSats)}
            </div>
            <p className="text-sm text-muted-foreground tabular-nums">
              spendable · {formatBtc(wallet.availableSats)}
              {wallet.availableLkr !== null && ` · ${lkr(wallet.availableLkr)}`}
            </p>
            {!!wallet.potSats && (
              <p className="text-xs text-muted-foreground tabular-nums">
                + {sats(wallet.potSats)} in savings pots (not spendable)
              </p>
            )}
          </div>
          {plan && status && (
            <>
              <CoverBar
                available={wallet.availableSats}
                plan={plan}
                barClass={status.bar}
              />
              <dl className="grid grid-cols-3 gap-2 border-t pt-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Owed now</dt>
                  <dd className="font-medium tabular-nums">
                    {sats(plan.owedSats)}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    {plan.owedCount} payment{plan.owedCount === 1 ? "" : "s"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Payouts a day
                  </dt>
                  <dd className="font-medium tabular-nums">
                    {sats(plan.avgDailyOutflowSats)}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    {plan.lookbackDays}-day average, by payment date
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Lasts</dt>
                  <dd className="font-medium tabular-nums">
                    {plan.daysOfCover === null
                      ? "No recent payouts"
                      : `${plan.daysOfCover} days`}
                  </dd>
                  <dd className="text-xs text-muted-foreground">
                    after paying what&apos;s owed
                  </dd>
                </div>
              </dl>
              <PlanNotes plan={plan} />
            </>
          )}
        </>
      )}
    </section>
  )
}

/** Payments left out of "owed now", so nobody misses them */
function PlanNotes({ plan }: { plan: LiquidityPlan }) {
  const notes: string[] = []
  if (plan.stoppedCount)
    notes.push(
      `${plan.stoppedCount} stopped settlement${plan.stoppedCount === 1 ? "" : "s"} (${sats(plan.stoppedSats ?? 0)}) not counted: sent only after a retry on Settlement reviews`
    )
  if (plan.unpricedCount)
    notes.push(
      `${plan.unpricedCount} paid buy${plan.unpricedCount === 1 ? "" : "s"} waiting for a price, not counted yet`
    )
  if (notes.length === 0) return null
  return (
    <ul className="space-y-1 text-xs text-muted-foreground">
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  )
}

/** Spendable against the top-up target, with the low line marked */
function CoverBar({
  available,
  plan,
  barClass,
}: {
  available: number
  plan: LiquidityPlan
  barClass: string
}) {
  const scale = Math.max(plan.targetSats, available, 1)
  const fill = Math.min(100, (available / scale) * 100)
  const low = Math.min(100, (plan.lowThresholdSats / scale) * 100)
  return (
    <div className="space-y-1">
      <div
        className="relative h-2 rounded-full bg-muted"
        role="meter"
        aria-label="Spendable compared with the top-up target"
        aria-valuemin={0}
        aria-valuemax={plan.targetSats}
        aria-valuenow={available}
      >
        <div
          className={cn("h-full rounded-full", barClass)}
          style={{ width: `${fill}%` }}
        />
        <div
          aria-hidden
          className="absolute -top-1 h-4 w-0.5 bg-foreground/60"
          style={{ left: `${low}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>Low at {sats(plan.lowThresholdSats)}</span>
        <span>Target {sats(plan.targetSats)}</span>
      </div>
    </div>
  )
}

function TopUp({
  plan,
  reserves,
}: {
  plan: LiquidityPlan
  reserves: LiquidityWallet[]
}) {
  if (plan.suggestedTopUpSats === 0) {
    return (
      <div className="rounded-lg border p-3 text-sm">
        <div className="text-xs text-muted-foreground">Suggested top-up</div>
        <div className="font-medium">
          None needed, it holds {plan.targetDays}+ days of payouts
        </div>
      </div>
    )
  }
  const reserve = reserves.find((w) => w.ok && w.availableSats !== null)
  const reserveShort =
    reserve?.availableSats != null &&
    reserve.availableSats < plan.suggestedTopUpSats
  return (
    <div
      className={cn(
        "rounded-lg border p-3",
        plan.status === "ok" ? "" : STATUS[plan.status].badge
      )}
    >
      <div className="text-xs opacity-80">Suggested top-up</div>
      <div className="text-xl font-semibold tracking-tight tabular-nums">
        {sats(plan.suggestedTopUpSats)}
      </div>
      <p className="text-xs tabular-nums opacity-80">
        {formatBtc(plan.suggestedTopUpSats)}
        {plan.suggestedTopUpLkr !== null && ` · ${lkr(plan.suggestedTopUpLkr)}`}
      </p>
      <p className="mt-1 text-xs opacity-80">
        Covers what&apos;s owed and {plan.targetDays} days of payouts.
      </p>
      {reserveShort && (
        <p className="mt-1 text-xs font-medium text-red-700 dark:text-red-400">
          More than the {reserve.label} holds.
        </p>
      )}
    </div>
  )
}

function WalletRow({ wallet }: { wallet: LiquidityWallet }) {
  return (
    <section className="space-y-1 rounded-lg border p-3">
      <h3 className="text-sm font-medium">{wallet.label}</h3>
      {!wallet.ok || wallet.balanceSats === null ? (
        <Unavailable wallet={wallet} />
      ) : (
        <>
          <div className="text-lg font-semibold tabular-nums">
            {sats(wallet.balanceSats)}
          </div>
          <p className="text-xs text-muted-foreground tabular-nums">
            {formatBtc(wallet.balanceSats)}
            {wallet.balanceLkr !== null && ` · ${lkr(wallet.balanceLkr)}`}
            {wallet.availableSats !== null &&
              wallet.availableSats !== wallet.balanceSats &&
              ` · ${sats(wallet.availableSats)} spendable`}
          </p>
        </>
      )}
      <p className="text-xs text-muted-foreground">{wallet.description}</p>
    </section>
  )
}
