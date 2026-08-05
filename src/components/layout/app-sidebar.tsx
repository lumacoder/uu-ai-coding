import type { LinkProps } from '@tanstack/react-router'
import { dashboardResource } from '@/app/resource-registry'
import { useLayout } from '@/context/layout-provider'
import { useNavigation } from '@/hooks/use-navigation'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar'
import { AppTitle } from './app-title'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'
import { resolveNavigationIcon } from './navigation-icons'
import type { NavGroup as NavGroupType, NavItem } from './types'

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  const { data: navigation = [] } = useNavigation()
  const rootMenus = navigation.filter((menu) => menu.parent_id === null)
  const navigationItems = rootMenus.flatMap<NavItem>((menu) => {
    const children = navigation.filter((item) => item.parent_id === menu.id)
    const icon = resolveNavigationIcon(menu.icon)

    if (menu.path) {
      return [{ title: menu.label, url: menu.path, icon }]
    }
    if (!children.length) return []
    return [
      {
        title: menu.label,
        icon,
        items: children.map((child) => ({
          title: child.label,
          url: child.path as LinkProps['to'],
          icon: resolveNavigationIcon(child.icon),
        })),
      },
    ]
  })
  const navGroups: NavGroupType[] = [
    {
      title: '导航',
      items:
        navigationItems.length > 0
          ? navigationItems
          : [
              {
                title: dashboardResource.label,
                url: dashboardResource.path as LinkProps['to'],
                icon: dashboardResource.icon,
              },
            ],
    },
  ]

  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        <AppTitle />
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
