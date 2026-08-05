import type { Database } from '@/integrations/supabase/database.types'

export type Supplier = Database['public']['Tables']['suppliers']['Row']
export type SupplierInsert = Database['public']['Tables']['suppliers']['Insert']

export const supplierStatuses = [
  'pending',
  'active',
  'suspended',
  'terminated',
] as const

export type SupplierStatus = (typeof supplierStatuses)[number]
