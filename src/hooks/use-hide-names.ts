import { useCallback, useSyncExternalStore } from "react"

/**
 * "Hide names": blurs members' names, usernames and contact details on
 * every page (for screen sharing). On by default; the header switch turns it
 * off, saved per browser.
 */
const KEY = "bd-admin:hide-names"
const listeners = new Set<() => void>()

function read(): boolean {
  try {
    return localStorage.getItem(KEY) !== "0"
  } catch {
    return true
  }
}

/** `[data-hide-names]` on <html> turns the blur on (index.css) */
function apply(hidden: boolean) {
  document.documentElement.toggleAttribute("data-hide-names", hidden)
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  // Another tab changed it
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) {
      apply(read())
      onChange()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener("storage", onStorage)
  }
}

// Before the first render, so names never flash unblurred
if (typeof document !== "undefined") apply(read())

export function useHideNames() {
  const hidden = useSyncExternalStore(subscribe, read, () => true)
  const setHidden = useCallback((next: boolean) => {
    try {
      localStorage.setItem(KEY, next ? "1" : "0")
    } catch {
      // Storage refused (private mode): still applies to this page
    }
    apply(next)
    listeners.forEach((listener) => listener())
  }, [])
  return [hidden, setHidden] as const
}
