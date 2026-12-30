import { DetailRow, DetailSection } from "@/components/detail-list"
import { MemberName } from "@/components/member-name"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDateTime } from "@/lib/format"

import { useMemberDetails } from "../hooks/use-members"
import type { MemberBankAccount, MemberWallet } from "../types"

const bankTone: Record<string, StatusTone> = {
  VERIFIED: "success",
  PENDING_REVIEW: "pending",
  REJECTED: "danger",
}
const bankLabel: Record<string, string> = {
  VERIFIED: "Verified",
  PENDING_REVIEW: "In review",
  REJECTED: "Rejected",
}

function walletTitle(wallet: MemberWallet) {
  if (wallet.kind === "web") return "Web app"
  return `Telegram ${wallet.telegramId ?? ""}`.trim()
}

function WalletRow({ wallet }: { wallet: MemberWallet }) {
  return (
    <DetailRow
      label={
        wallet.label ? (
          <MemberName>{wallet.label}</MemberName>
        ) : (
          walletTitle(wallet)
        )
      }
    >
      {wallet.closedAt ? (
        <StatusBadge tone="neutral">Closed</StatusBadge>
      ) : wallet.ceypassTelegram === "unlinked" ? (
        <StatusBadge tone="pending">Unlinked in CeyPass</StatusBadge>
      ) : wallet.ceypassTelegram === "linked" ? (
        <StatusBadge tone="success">Linked in CeyPass</StatusBadge>
      ) : (
        <span className="text-muted-foreground">Open</span>
      )}
      <span className="block text-xs font-normal text-muted-foreground">
        {/* Support looks members up by Telegram ID: shown even under a label */}
        {wallet.label ? `${walletTitle(wallet)} · ` : ""}
        {wallet.closedAt
          ? `Closed ${formatDateTime(wallet.closedAt)}`
          : `Since ${formatDateTime(wallet.createdAt)}`}
      </span>
    </DetailRow>
  )
}

function BankRow({ account }: { account: MemberBankAccount }) {
  return (
    <DetailRow label={`${account.bankName} ${account.accountNumber}`}>
      <span className="inline-flex flex-wrap justify-end gap-1">
        {account.payout && <StatusBadge tone="success">Payout</StatusBadge>}
        <StatusBadge tone={bankTone[account.status] ?? "neutral"}>
          {bankLabel[account.status] ?? account.status}
        </StatusBadge>
      </span>
      <span className="block text-xs font-normal text-muted-foreground">
        <MemberName>{account.holderName}</MemberName>
        {account.isDefault ? " · CeyPass default" : ""}
        {account.isDefault === null && account.fromCeyPass
          ? " · from CeyPass"
          : ""}
        {account.rejectionReason ? ` · ${account.rejectionReason}` : ""}
      </span>
    </DetailRow>
  )
}

/** The member's wallets and bank accounts, loaded when the sheet opens. */
export function MemberWalletsAndBanks({ memberId }: { memberId: string }) {
  const { data, isPending, error } = useMemberDetails(memberId)

  if (isPending) return <Skeleton className="h-32 w-full" />
  if (error || !data) {
    return (
      <p className="text-sm text-muted-foreground">
        Couldn&apos;t load wallets and bank accounts.
      </p>
    )
  }
  return (
    <>
      <DetailSection title="Wallets">
        {data.wallets.length === 0 ? (
          <p className="text-sm text-muted-foreground">No wallets</p>
        ) : (
          data.wallets.map((wallet) => (
            <WalletRow key={wallet.id} wallet={wallet} />
          ))
        )}
      </DetailSection>
      <DetailSection
        title={
          data.bankSource === "ceypass"
            ? "Bank accounts (CeyPass)"
            : "Bank accounts (saved in Bitcoin Deepa)"
        }
      >
        {data.bankAccounts === null ? (
          <p className="text-sm text-muted-foreground">
            CeyPass couldn&apos;t be read right now.
          </p>
        ) : data.bankAccounts.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bank accounts</p>
        ) : (
          data.bankAccounts.map((account) => (
            <BankRow key={account.id} account={account} />
          ))
        )}
        {data.bankAccounts?.some((a) => a.status === "VERIFIED") &&
        !data.bankAccounts.some((a) => a.payout) ? (
          <p className="text-xs text-amber-700 dark:text-amber-400">
            No payout account chosen yet.
          </p>
        ) : null}
      </DetailSection>
    </>
  )
}
