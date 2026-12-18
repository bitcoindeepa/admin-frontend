import { cn } from "@/lib/utils"

/** A member's name, username, email or phone: blurred while "Hide names" is on */
export function MemberName({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <span className={cn("member-name", className)}>{children}</span>
}
