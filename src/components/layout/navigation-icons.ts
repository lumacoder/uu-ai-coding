import {
  Circle,
  FileText,
  KeyRound,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShieldCheck,
} from 'lucide-react'

const navigationIcons = {
  circle: Circle,
  'file-text': FileText,
  'key-round': KeyRound,
  'layout-dashboard': LayoutDashboard,
  menu: Menu,
  package: Package,
  settings: Settings,
  'shield-check': ShieldCheck,
} as const

export const navigationIconOptions = [
  { value: 'circle', label: '圆点' },
  { value: 'layout-dashboard', label: '工作台' },
  { value: 'package', label: '业务资源' },
  { value: 'settings', label: '系统设置' },
  { value: 'shield-check', label: '角色/安全' },
  { value: 'key-round', label: '权限' },
  { value: 'menu', label: '菜单' },
  { value: 'file-text', label: '文档/报表' },
] as const

export function resolveNavigationIcon(name: string) {
  return navigationIcons[name as keyof typeof navigationIcons] ?? Circle
}
