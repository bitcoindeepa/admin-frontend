import { Skeleton } from "@/components/ui/skeleton"

/** Shown while the first route's loaders (e.g. the session check) run. */
export function LoadingScreen() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-linear-to-br from-background via-muted/20 to-background">
      <div className="space-y-6 text-center">
        <div className="relative mx-auto size-16">
          <div className="size-16 rounded-full border-4 border-muted" />
          <div className="absolute top-0 left-0 size-16 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
        <div className="space-y-2">
          <Skeleton className="mx-auto h-6 w-[200px]" />
          <Skeleton className="mx-auto h-4 w-[160px]" />
        </div>
      </div>
    </div>
  )
}
