import { LogOutIcon } from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { HideNamesToggle } from "@/components/hide-names-toggle"
import { usePermissions, useSession, useSignOut } from "@/features/auth"

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function AppHeader() {
  const { data: session } = useSession()
  const signOut = useSignOut()
  const { roleName } = usePermissions()
  const user = session?.user

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4 md:h-16 md:gap-4 md:px-6">
      <SidebarTrigger />
      <Separator
        orientation="vertical"
        className="h-6 data-vertical:self-auto"
      />
      <div className="flex flex-1 items-center justify-between">
        <p className="truncate text-base font-semibold md:text-lg">
          Welcome, {user?.name.split(" ")[0] || user?.email || "Admin"}
        </p>
        <div className="flex items-center gap-2">
          <HideNamesToggle />
          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                  />
                }
              >
                <Avatar className="size-8">
                  <AvatarImage src={user.image ?? undefined} alt={user.name} />
                  <AvatarFallback className="text-xs">
                    {initials(user.name || user.email)}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm leading-none font-medium text-foreground">
                          {user.name}
                        </p>
                        <Badge
                          variant="secondary"
                          className="px-1.5 py-0 text-xs"
                        >
                          {roleName ?? "No role"}
                        </Badge>
                      </div>
                      <p className="truncate text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={signOut.isPending}
                  onClick={() => signOut.mutate()}
                >
                  <LogOutIcon />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
