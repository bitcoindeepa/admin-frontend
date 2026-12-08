import { AlertTriangleIcon } from "lucide-react"
import { useRevalidator, useRouteError } from "react-router"

import { Button } from "@/components/ui/button"

/**
 * A page's loader failed for a reason other than being signed out, e.g.
 * /admin/me answered 5xx or the API couldn't be reached. Retrying is the
 * way out; sending the admin to /login would bounce them straight back.
 */
export function RouteError() {
  const error = useRouteError()
  const revalidator = useRevalidator()
  const message =
    error instanceof Error ? error.message : "Something went wrong"
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-muted">
        <AlertTriangleIcon className="size-7 text-muted-foreground" />
      </div>
      <h1 className="text-2xl font-semibold">Couldn&apos;t load this page</h1>
      <p className="text-muted-foreground">{message}</p>
      <Button
        disabled={revalidator.state === "loading"}
        onClick={() => void revalidator.revalidate()}
      >
        Try again
      </Button>
    </div>
  )
}
