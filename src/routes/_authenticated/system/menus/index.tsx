import { createFileRoute, redirect } from '@tanstack/react-router'
import { canAccess } from '@/integrations/supabase/permissions'
import { MenusPage } from '@/features/system-management/menus'
import { systemManagementSearchSchema } from '@/features/system-management/search'

export const Route = createFileRoute('/_authenticated/system/menus/')({
  beforeLoad: async () => {
    if (!(await canAccess('menus', 'list'))) throw redirect({ to: '/403' })
  },
  validateSearch: systemManagementSearchSchema,
  component: MenusPage,
})
