import { Menu } from 'lucide-react'
import type { ResourceDefinition } from '../resource-registry'

export const menusResource: ResourceDefinition = {
  name: 'menus',
  label: '菜单管理',
  path: '/system/menus',
  icon: Menu,
  permissions: {
    list: 'menus.list',
    show: 'menus.show',
    create: 'menus.create',
    edit: 'menus.edit',
    delete: 'menus.delete',
  },
}
