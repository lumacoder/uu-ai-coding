import type { PermissionKey } from '@/app/resource-registry'
import { supabaseClient } from './client'

let cachedUserId: string | null = null
let cachedPermissions: PermissionKey[] = []

export function clearPermissionCache() {
  cachedUserId = null
  cachedPermissions = []
}

export async function getPermissionKeys(force = false) {
  const {
    data: { session },
  } = await supabaseClient.auth.getSession()

  if (!session) {
    clearPermissionCache()
    return []
  }

  if (!force && cachedUserId === session.user.id) {
    return cachedPermissions
  }

  const { data, error } = await supabaseClient.rpc('current_user_permissions')
  if (error) throw error

  cachedUserId = session.user.id
  cachedPermissions = (data ?? []) as PermissionKey[]
  return cachedPermissions
}

export async function canAccess(resource: string, action: string) {
  const permissions = await getPermissionKeys()
  return permissions.includes(`${resource}.${action}` as PermissionKey)
}
