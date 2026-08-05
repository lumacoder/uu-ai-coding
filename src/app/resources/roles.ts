import { ShieldCheck } from 'lucide-react'
import type { ResourceDefinition } from '../resource-registry'

export const rolesResource: ResourceDefinition = {
  name: 'roles',
  label: '角色管理',
  path: '/system/roles',
  icon: ShieldCheck,
  permissions: {
    list: 'roles.list',
    show: 'roles.show',
    create: 'roles.create',
    edit: 'roles.edit',
    delete: 'roles.delete',
  },
}
