import { Logo } from "@/components/logo"
import { FieldDescription } from "@/components/ui/field"

/** Centered logo + title + text, for the signed-out pages. */
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <Logo className="h-20 w-auto" />
          <h1 className="text-xl font-bold">{title}</h1>
          {description && <FieldDescription>{description}</FieldDescription>}
        </div>
        {children}
      </div>
    </div>
  )
}
