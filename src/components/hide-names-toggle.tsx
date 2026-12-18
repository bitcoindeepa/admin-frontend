import { EyeIcon, EyeOffIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useHideNames } from "@/hooks/use-hide-names"

/** Header switch that blurs members' names on every page */
export function HideNamesToggle() {
  const [hidden, setHidden] = useHideNames()
  const Icon = hidden ? EyeOffIcon : EyeIcon
  return (
    <Button
      variant={hidden ? "secondary" : "ghost"}
      size="sm"
      aria-pressed={hidden}
      onClick={() => setHidden(!hidden)}
    >
      <Icon />
      {/* One label: aria-pressed says whether it is on */}
      <span className="max-sm:sr-only">Hide names</span>
    </Button>
  )
}
