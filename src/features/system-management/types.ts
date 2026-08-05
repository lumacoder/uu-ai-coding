import type { Database } from '@/integrations/supabase/database.types'

export type Role = Database['public']['Tables']['roles']['Row']
export type Permission = Database['public']['Tables']['permissions']['Row']
export type RolePermission =
  Database['public']['Tables']['role_permissions']['Row']
export type MenuRecord = Database['public']['Tables']['menus']['Row']
