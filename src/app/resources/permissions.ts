import { KeyRound } from 'lucide-react'
import type { ResourceDefinition } from '../resource-registry'

export const permissionsResource: ResourceDefinition = {
  name: 'permissions',
  label: '权限管理',
  path: '/system/permissions',
  icon: KeyRound,
  permissions: {
    list: 'permissions.list',
    show: 'permissions.show',
    create: 'permissions.create',
    edit: 'permissions.edit',
    delete: 'permissions.delete',
  },
}
