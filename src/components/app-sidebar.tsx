import { useQuery } from "@tanstack/react-query"
import { Link, useLocation } from "react-router"

import { ModeToggle } from "@/components/mode-toggle"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { usePermissions } from "@/features/auth"
import { pendingSettlementReviewsQueryOptions } from "@/features/settlement-reviews"
import { visibleSections, type DashboardSection } from "@/lib/route-access"

export function AppSidebar() {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()
  const { can } = usePermissions()
  const sections = visibleSections(can)
  const mainItems = sections.filter((s) => s.group === "main")
  const adminItems = sections.filter((s) => s.group === "admin")
  const { data: settlement } = useQuery({
    ...pendingSettlementReviewsQueryOptions(),
    enabled: can("settlement_review"),
  })
  // A count waiting for a human, shown at the right of its item
  const badges: Record<string, number | undefined> = {
    "/settlement-reviews": settlement?.pending,
  }

  const renderItems = (items: DashboardSection[]) =>
    items.map(({ path, title, icon: Icon }) => (
      <SidebarMenuItem key={path}>
        <SidebarMenuButton
          isActive={pathname === path || pathname.startsWith(`${path}/`)}
          tooltip={title}
          // Desktop sidebar is md+ only, so max-md: styles only hit the mobile drawer
          className="max-md:h-12 max-md:gap-3 max-md:rounded-lg max-md:px-3 max-md:text-base max-md:[&>svg]:size-5"
          render={<Link to={path} onClick={() => setOpenMobile(false)} />}
        >
          <Icon />
          <span>{title}</span>
        </SidebarMenuButton>
        {!!badges[path] && (
          <SidebarMenuBadge className="bg-destructive text-white">
            {badges[path]}
          </SidebarMenuBadge>
        )}
      </SidebarMenuItem>
    ))

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center justify-between px-2 py-1">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <img
                src="/BDLogo_White.svg"
                alt=""
                className="size-5 object-contain dark:hidden"
              />
              <img
                src="/BDLogo_Black.svg"
                alt=""
                className="hidden size-5 object-contain dark:block"
              />
            </div>
            <div>
              <p className="text-sm font-semibold">BitcoinDeepa</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
          </Link>
          <ModeToggle />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="max-md:gap-1.5">
              {renderItems(mainItems)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {adminItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel className="max-md:text-sm">
              Administration
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="max-md:gap-1.5">
                {renderItems(adminItems)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
