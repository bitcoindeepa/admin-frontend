import { ApiError } from "@/lib/api"

/**
 * A widget's load error. A 404 means the API is older than this dashboard
 * (the endpoint isn't deployed yet): say so instead of showing "Not Found".
 */
export function WidgetError({ error }: { error: Error }) {
  if (error instanceof ApiError && error.status === 404) {
    return (
      <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        Needs the latest backend. This shows up once the API update is deployed.
      </p>
    )
  }
  return <p className="text-sm text-destructive">{error.message}</p>
}
