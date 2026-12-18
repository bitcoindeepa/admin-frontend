import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import {
  AlertTriangleIcon,
  BanIcon,
  CheckCircle2Icon,
  HourglassIcon,
  RotateCcwIcon,
  Undo2Icon,
} from "lucide-react"
import { Link } from "react-router"

import { memberHandles } from "@/components/member-label"
import { MemberName } from "@/components/member-name"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { usePermissions } from "@/features/auth"
import { formatDateTime, formatLkr, formatNumber } from "@/lib/format"

import {
  settlementReviewsQueryOptions,
  type ReviewMember,
  type ReviewQueue,
} from "../api/settlement-reviews"
import {
  ConfirmActionSheet,
  type PendingAction,
} from "../components/confirm-action-sheet"

const sats = (value: number | null) =>
  value === null ? "—" : `${formatNumber(value)} sats`
const lkr = (value: number | null) => (value === null ? "—" : formatLkr(value))
const when = (iso: string | null) => (iso ? formatDateTime(iso) : "—")

function Member({ member }: { member: ReviewMember | null }) {
  if (!member) return <span className="text-muted-foreground">Unknown</span>
  return (
    <Link
      to={`/members?q=${encodeURIComponent(member.id)}`}
      className="flex flex-col hover:underline"
    >
      <MemberName>{member.name}</MemberName>
      <MemberName className="text-xs text-muted-foreground">
        {memberHandles(member)}
      </MemberName>
    </Link>
  )
}

function Section<T>({
  title,
  description,
  queue,
  empty,
  head,
  row,
}: {
  title: string
  description: string
  queue: ReviewQueue<T>
  empty: string
  head: string[]
  row: (item: T) => React.ReactNode
}) {
  const more = queue.total - queue.items.length
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {title}
          {queue.total > 0 && (
            <Badge variant="destructive" className="tabular-nums">
              {queue.total}
            </Badge>
          )}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {queue.total === 0 ? (
          <p className="text-sm text-muted-foreground">{empty}</p>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  {head.map((h) => (
                    <TableHead key={h}>{h}</TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>{queue.items.map(row)}</TableBody>
            </Table>
            {more > 0 && (
              <p className="mt-2 text-sm text-muted-foreground">
                and {formatNumber(more)} more (oldest shown first)
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * What waits for a human: the same queues as the 3-hourly "Waiting for
 * review" Telegram reminder, with buttons for the fixes.
 */
export function SettlementReviewsPage() {
  const { data, isPending, isError, error, refetch, isRefetching } = useQuery(
    settlementReviewsQueryOptions()
  )
  const [pending, setPending] = useState<PendingAction | null>(null)
  const canWrite = usePermissions().can("settlement_review", "write")

  const header = (
    <PageHeader
      icon={HourglassIcon}
      title="Settlement Reviews"
      description={
        data?.total
          ? `${data.total} item${data.total === 1 ? "" : "s"} waiting for a human`
          : "Payments, buys, plans and sales that need a human"
      }
      onRefresh={() => void refetch()}
      refreshing={isRefetching}
    />
  )

  if (isPending) {
    return (
      <div className="space-y-6">
        {header}
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }
  if (isError) {
    return (
      <div className="space-y-6">
        {header}
        <p className="text-sm text-destructive">
          Couldn&apos;t load the review queues: {error.message}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {header}
      {data.total === 0 && (
        <p className="text-sm text-muted-foreground">
          Nothing is waiting for a human.
        </p>
      )}

      <Section
        title="Paid but not settled"
        description="Settlement stopped retrying. Check PayHere shows the payment as received and the bot has no transfer for it, fix the reason, then retry."
        queue={data.stoppedSettlements}
        empty="No stopped settlements"
        head={["Payment", "Member", "Amount", "Reason", "Last try", ""]}
        row={(item) => (
          <TableRow key={item.paymentId}>
            <TableCell className="font-mono">
              {item.paymentId}
              <span className="block font-sans text-xs text-muted-foreground">
                {item.kind === "ONE_TIME" ? "One-time buy" : "DCA plan"}
              </span>
            </TableCell>
            <TableCell>
              <Member member={item.member} />
            </TableCell>
            <TableCell>
              {sats(item.satoshis)}
              <span className="block text-xs text-muted-foreground">
                {lkr(item.grossLkr)}
              </span>
            </TableCell>
            <TableCell className="max-w-xs whitespace-normal">
              {item.failure ? (
                <>
                  <Badge variant="outline">{item.failure}</Badge>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {item.failureHint}
                  </span>
                </>
              ) : (
                <span className="text-muted-foreground">Not recorded</span>
              )}
            </TableCell>
            <TableCell>{when(item.lastRetryAt)}</TableCell>
            <TableCell className="text-right">
              {canWrite && (
                <>
                  <Button
                    size="sm"
                    onClick={() =>
                      setPending({
                        action: { type: "retry", paymentId: item.paymentId },
                        title: "Retry settlement",
                        description:
                          "Settlement sends it again within a minute, with the same memo as before. When an earlier attempt's outcome is unknown it checks the member's bot history first, and sends nothing while that history can't be read. A large amount may need approval in the bot.",
                        warning:
                          item.failure === null
                            ? `An earlier attempt's outcome wasn't recorded, so it may have gone out under another memo. Check the member's bot history for a transfer with "Ref: ${item.paymentId}" before retrying.`
                            : undefined,
                        details: [
                          ["Payment", item.paymentId],
                          [
                            "Member",
                            <MemberName>
                              {item.member?.name ?? "Unknown"}
                            </MemberName>,
                          ],
                          ["Sats", sats(item.satoshis)],
                          ["Last failure", item.failure ?? "—"],
                        ],
                        confirmLabel: "Retry now",
                        done: "Retry requested",
                      })
                    }
                  >
                    <RotateCcwIcon />
                    Retry
                  </Button>
                </>
              )}
            </TableCell>
          </TableRow>
        )}
      />

      <Section
        title="Held one-time buys"
        description="Paid twice, paid late or over the member's daily limit. Release it to settle, or refund it in PayHere and mark it refunded here."
        queue={data.heldBuys}
        empty="No held buys"
        head={["Payment", "Member", "Amount", "Why it's held", "Paid", ""]}
        row={(item) => (
          <TableRow key={item.paymentId}>
            <TableCell className="font-mono">{item.paymentId}</TableCell>
            <TableCell>
              <Member member={item.member} />
            </TableCell>
            <TableCell>
              {lkr(item.grossLkr)}
              <span className="block text-xs text-muted-foreground">
                {sats(item.satoshis)}
              </span>
            </TableCell>
            <TableCell className="max-w-xs whitespace-normal">
              {item.holdReason}
            </TableCell>
            <TableCell>{when(item.createdAt)}</TableCell>
            <TableCell className="space-x-2 text-right whitespace-nowrap">
              {canWrite && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPending({
                        action: {
                          type: "release-hold",
                          paymentId: item.paymentId,
                        },
                        title: "Release hold",
                        description:
                          "Settlement will pay this buy's sats. If it should be refunded instead, refund it in PayHere and use Refunded in PayHere.",
                        details: [
                          ["Payment", item.paymentId],
                          [
                            "Member",
                            <MemberName>
                              {item.member?.name ?? "Unknown"}
                            </MemberName>,
                          ],
                          ["Amount", lkr(item.grossLkr)],
                          ["Held because", item.holdReason],
                        ],
                        confirmLabel: "Release and settle",
                        done: "Hold released",
                      })
                    }
                  >
                    <CheckCircle2Icon />
                    Release
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPending({
                        action: {
                          type: "mark-refunded",
                          paymentId: item.paymentId,
                        },
                        title: "Refunded in PayHere",
                        description:
                          "Only once the refund shows in the PayHere portal. Records that this buy was refunded: it is never settled and leaves this list. Nothing is sent to PayHere.",
                        details: [
                          ["Payment", item.paymentId],
                          [
                            "Member",
                            <MemberName>
                              {item.member?.name ?? "Unknown"}
                            </MemberName>,
                          ],
                          ["Amount", lkr(item.grossLkr)],
                          ["Held because", item.holdReason],
                        ],
                        confirmLabel: "It's refunded",
                        done: "Marked as refunded",
                      })
                    }
                  >
                    <Undo2Icon />
                    Refunded in PayHere
                  </Button>
                </>
              )}
            </TableCell>
          </TableRow>
        )}
      />

      <Section
        title="Ended plans PayHere may still bill"
        description="Replaced or duplicate plans whose PayHere cancel didn't go through: the member may be charged twice until it's cancelled."
        queue={data.plansStillBilling}
        empty="No plans waiting for PayHere"
        head={["Plan", "Member", "Why it ended", "Ended", ""]}
        row={(item) => {
          const why =
            item.endedReason === "SWITCHED"
              ? `Replaced by ${item.replacedBy ?? "?"}`
              : "Duplicate checkout"
          const details: [string, React.ReactNode][] = [
            ["Plan", item.subscriptionId],
            [
              "Member",
              <MemberName>{item.member?.name ?? "Unknown"}</MemberName>,
            ],
            ["Why it ended", why],
          ]
          return (
            <TableRow key={item.subscriptionId}>
              <TableCell className="font-mono">{item.subscriptionId}</TableCell>
              <TableCell>
                <Member member={item.member} />
              </TableCell>
              <TableCell>{why}</TableCell>
              <TableCell>{when(item.endedAt)}</TableCell>
              <TableCell className="space-x-2 text-right whitespace-nowrap">
                {canWrite && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPending({
                          action: {
                            type: "cancel-plan",
                            subscriptionId: item.subscriptionId,
                            alreadyCancelled: true,
                          },
                          title: "Mark as cancelled in PayHere",
                          description:
                            "Only if someone already cancelled this plan in the PayHere portal. Nothing is sent to PayHere.",
                          details,
                          confirmLabel: "It's cancelled",
                          done: "Recorded as cancelled",
                        })
                      }
                    >
                      Already cancelled
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        setPending({
                          action: {
                            type: "cancel-plan",
                            subscriptionId: item.subscriptionId,
                            alreadyCancelled: false,
                          },
                          title: "Cancel at PayHere",
                          description:
                            "Asks PayHere to stop billing this plan. The member's current plan is not affected.",
                          details,
                          confirmLabel: "Cancel at PayHere",
                          done: "Cancelled at PayHere",
                          destructive: true,
                        })
                      }
                    >
                      <BanIcon />
                      Cancel at PayHere
                    </Button>
                  </>
                )}
              </TableCell>
            </TableRow>
          )
        }}
      />

      <Section
        title="Sales in review"
        description="The member's sats were collected but the payout or refund outcome is unknown. Check CeyPay and the bot before deciding; there's no button for these yet."
        queue={data.salesInReview}
        empty="No sales in review"
        head={["Order", "Member", "Amount", "Reason", "Since"]}
        row={(item) => (
          <TableRow key={item.orderId}>
            <TableCell className="font-mono text-xs">{item.orderId}</TableCell>
            <TableCell>
              <Member member={item.member} />
            </TableCell>
            <TableCell>
              {sats(item.satoshis)}
              <span className="block text-xs text-muted-foreground">
                {lkr(item.amountLkr)}
              </span>
            </TableCell>
            <TableCell className="max-w-xs whitespace-normal">
              {item.failureReason ?? "—"}
            </TableCell>
            <TableCell>{when(item.updatedAt)}</TableCell>
          </TableRow>
        )}
      />

      {data.refundsAwaitingApproval && (
        <Section
          title="Refunds waiting for approval"
          description={`The payout failed, so the member's sats are being returned, but the refund is above the bot's approval threshold and nothing moves until a human approves it. Approve the bot transaction in Telegram; the sale then finishes the refund by itself. Flagged after ${data.refundsAwaitingApproval.overdueAfterHours} hours.`}
          queue={data.refundsAwaitingApproval}
          empty="No refunds waiting for approval"
          head={[
            "Order",
            "Member",
            "Amount",
            "Bot transaction",
            "Waiting since",
          ]}
          row={(item) => (
            <TableRow key={item.orderId}>
              <TableCell className="font-mono text-xs">
                {item.orderId}
                {item.failureReason && (
                  <span className="block max-w-xs font-sans whitespace-normal text-muted-foreground">
                    {item.failureReason}
                  </span>
                )}
              </TableCell>
              <TableCell>
                <Member member={item.member} />
              </TableCell>
              <TableCell>
                {sats(item.satoshis)}
                <span className="block text-xs text-muted-foreground">
                  {lkr(item.amountLkr)}
                </span>
              </TableCell>
              <TableCell className="font-mono text-xs">
                {item.botTransactionId}
              </TableCell>
              <TableCell>
                {when(item.waitingSince)}
                {item.overdue && (
                  <Badge variant="destructive" className="mt-1 flex w-fit">
                    <AlertTriangleIcon />
                    Over {data.refundsAwaitingApproval?.overdueAfterHours}h
                  </Badge>
                )}
              </TableCell>
            </TableRow>
          )}
        />
      )}

      <ConfirmActionSheet pending={pending} onClose={() => setPending(null)} />
    </div>
  )
}
