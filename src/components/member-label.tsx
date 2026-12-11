import { MemberName } from "@/components/member-name"

/** Who a member is, as the backend sends it on admin lists */
export interface MemberIdentity {
  /** Member ID (a UUID; older members may still have their Telegram ID here) */
  id: string
  /** Null when the member has no Telegram (older backends don't send it) */
  telegramId?: string | null
  name: string
  /** Telegram username at the last login */
  tgUsername?: string | null
  /** Bitcoin Deepa @username */
  username?: string | null
}

/**
 * The member's Telegram ID, or null when they have none. Older backends don't
 * send `telegramId`; there the member ID was the Telegram ID when all digits.
 */
export function telegramIdOf(member: {
  id: string
  telegramId?: string | null
}): string | null {
  if (member.telegramId !== undefined) return member.telegramId
  return /^\d+$/.test(member.id) ? member.id : null
}

/**
 * "Telegram · App user · ID", the way the ops logs name a member: the
 * Telegram username, the Bitcoin Deepa @username and the Telegram ID (the
 * member ID when there is no Telegram ID), leaving out what the member
 * doesn't have.
 */
export function memberHandles(member: MemberIdentity): string {
  return [
    member.tgUsername && `TG @${member.tgUsername}`,
    member.username && `App @${member.username}`,
    telegramIdOf(member) ?? member.id,
  ]
    .filter(Boolean)
    .join(" · ")
}

/** Name over "TG @x · App @y · id", for a table cell */
export function MemberLabel({ member }: { member: MemberIdentity }) {
  return (
    <div className="flex flex-col">
      <MemberName>{member.name || "—"}</MemberName>
      <MemberName className="text-xs text-muted-foreground">
        {memberHandles(member)}
      </MemberName>
    </div>
  )
}

/** A username, or a dash when there is none */
export const handle = (value: string | null | undefined) =>
  value ? `@${value}` : "—"
