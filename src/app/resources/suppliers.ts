import { Building2 } from 'lucide-react'
import type { ResourceDefinition } from '../resource-registry'

export const suppliersResource: ResourceDefinition = {
  name: 'suppliers',
  label: '供应商管理',
  path: '/suppliers',
  icon: Building2,
  permissions: {
    list: 'suppliers.list',
    show: 'suppliers.show',
    create: 'suppliers.create',
    edit: 'suppliers.edit',
    delete: 'suppliers.delete',
    export: 'suppliers.export',
  },
}
