import { createFileRoute, redirect } from '@tanstack/react-router'
import { canAccess } from '@/integrations/supabase/permissions'
import { RolesPage } from '@/features/system-management/roles'
import { systemManagementSearchSchema } from '@/features/system-management/search'

export const Route = createFileRoute('/_authenticated/system/roles/')({
  beforeLoad: async () => {
    if (!(await canAccess('roles', 'list'))) throw redirect({ to: '/403' })
  },
  validateSearch: systemManagementSearchSchema,
  component: RolesPage,
})
