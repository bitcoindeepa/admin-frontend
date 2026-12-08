import { MemberName } from "@/components/member-name"

/** Who a member is, as the backend sends it on admin lists */
export interface MemberIdentity {
  id: string
  name: string
  /** Telegram username at the last login */
  tgUsername?: string | null
  /** Bitcoin Deepa @username */
  username?: string | null
}

/**
 * "Telegram · App user · ID", the way the ops logs name a member: the
 * Telegram username, the Bitcoin Deepa @username and the Telegram ID, leaving
 * out the usernames the member doesn't have.
 */
export function memberHandles(member: MemberIdentity): string {
  return [
    member.tgUsername && `TG @${member.tgUsername}`,
    member.username && `App @${member.username}`,
    member.id,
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
