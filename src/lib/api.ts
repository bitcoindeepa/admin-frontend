import { env } from "@/lib/env"

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

/** GET a JSON endpoint on the backend, sending the admin session cookie. */
export async function apiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  })
  return readJson<T>(res)
}

/** Send JSON to the backend with the admin session cookie. */
async function apiSend<T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown
): Promise<T> {
  const res = await fetch(`${env.apiUrl}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body ?? {}),
  })
  return readJson<T>(res)
}

export const apiPost = <T>(path: string, body?: unknown) =>
  apiSend<T>("POST", path, body)

export const apiPatch = <T>(path: string, body?: unknown) =>
  apiSend<T>("PATCH", path, body)

export const apiDelete = <T>(path: string) => apiSend<T>("DELETE", path)

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let message = res.statusText || "Request failed"
    try {
      const body = (await res.json()) as { message?: unknown }
      if (typeof body.message === "string") message = body.message
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, message)
  }
  return (await res.json()) as T
}

/** Query string from a filters object, skipping empty values. */
export function toSearchParams(filters: object) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value))
    }
  }
  return params.toString()
}
