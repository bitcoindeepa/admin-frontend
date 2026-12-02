import { useQuery } from "@tanstack/react-query"

import { Skeleton } from "@/components/ui/skeleton"
import { env } from "@/lib/env"
import { cn } from "@/lib/utils"

/** The backend's public health check (NestJS Terminus) */
interface HealthResponse {
  status: "ok" | "error" | "shutting_down"
  details: Record<string, { status: "up" | "down"; [key: string]: unknown }>
}

const checkLabels: Record<string, string> = {
  database: "Database",
  redis: "Redis",
  memory_heap: "Memory (heap)",
  memory_rss: "Memory (RSS)",
  storage: "Disk",
}

/**
 * GET /health answers 503 with the same body when a check fails, so read the
 * body either way; only an unreachable API is an error.
 */
async function getHealth(): Promise<HealthResponse> {
  const res = await fetch(`${env.apiUrl}/health`, {
    headers: { Accept: "application/json" },
  })
  const body = (await res.json().catch(() => null)) as HealthResponse | null
  if (!body?.details) throw new Error(`Health check failed (${res.status})`)
  return body
}

export function SystemHealthWidget() {
  const { data, isPending, isError, dataUpdatedAt } = useQuery({
    queryKey: ["admin", "system-health"],
    queryFn: getHealth,
    refetchInterval: 60_000,
    retry: false,
  })

  if (isPending) return <Skeleton className="h-40 w-full" />

  const rows: { name: string; up: boolean }[] = isError
    ? [{ name: "API", up: false }]
    : [
        { name: "API", up: true },
        ...Object.entries(data.details).map(([key, check]) => ({
          name: checkLabels[key] ?? key,
          up: check.status === "up",
        })),
      ]

  return (
    <div className="space-y-2">
      <ul className="divide-y text-sm">
        {rows.map((row) => (
          <li key={row.name} className="flex items-center justify-between py-2">
            <span className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  row.up ? "bg-green-600" : "bg-red-600"
                )}
              />
              {row.name}
            </span>
            <span
              className={cn(
                "text-xs font-medium",
                row.up
                  ? "text-muted-foreground"
                  : "text-red-700 dark:text-red-400"
              )}
            >
              {row.up ? "Up" : "Down"}
            </span>
          </li>
        ))}
      </ul>
      {!isError && (
        <p className="text-xs text-muted-foreground">
          Checked{" "}
          {new Date(dataUpdatedAt).toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
          })}
          , every minute
        </p>
      )}
    </div>
  )
}
