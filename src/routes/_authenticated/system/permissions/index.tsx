import { createFileRoute, redirect } from '@tanstack/react-router'
import { canAccess } from '@/integrations/supabase/permissions'
import { PermissionsPage } from '@/features/system-management/permissions'
import { systemManagementSearchSchema } from '@/features/system-management/search'

export const Route = createFileRoute('/_authenticated/system/permissions/')({
  beforeLoad: async () => {
    if (!(await canAccess('permissions', 'list')))
      throw redirect({ to: '/403' })
  },
  validateSearch: systemManagementSearchSchema,
  component: PermissionsPage,
})
