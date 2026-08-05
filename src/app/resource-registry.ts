import { type LucideIcon, LayoutDashboard } from 'lucide-react'
// RESOURCE_IMPORTS_START
import { menusResource } from './resources/menus'
import { permissionsResource } from './resources/permissions'
import { rolesResource } from './resources/roles'
import { suppliersResource } from './resources/suppliers'

// RESOURCE_IMPORTS_END

export const permissionActions = [
  'list',
  'show',
  'create',
  'edit',
  'delete',
  'export',
] as const

export type PermissionAction = (typeof permissionActions)[number]
export type PermissionKey = `${string}.${PermissionAction}`

export type ResourceDefinition = {
  name: string
  label: string
  path: string
  icon: LucideIcon
  permissions: Partial<Record<PermissionAction, PermissionKey>>
}

export const dashboardResource: ResourceDefinition = {
  name: 'dashboard',
  label: '工作台',
  path: '/',
  icon: LayoutDashboard,
  permissions: {},
}

export const resourceDefinitions: ResourceDefinition[] = [
  suppliersResource,
  rolesResource,
  permissionsResource,
  menusResource,
  // RESOURCE_DEFINITIONS_START
  // RESOURCE_DEFINITIONS_END
]

export const refineResources = resourceDefinitions.map((resource) => ({
  name: resource.name,
  list: resource.path,
  meta: {
    label: resource.label,
    canDelete: Boolean(resource.permissions.delete),
  },
}))

export function getResourceDefinition(name: string) {
  return resourceDefinitions.find((resource) => resource.name === name)
}
