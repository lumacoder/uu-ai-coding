import { useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCan, useDelete, useList } from '@refinedev/core'
import { useTable as useRefineTable } from '@refinedev/react-table'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  AdminFilterBar,
  AdminPage,
  AdminTable,
  ConfirmDeleteDialog,
} from '@/components/admin'
import { buildTextSearchFilters } from '../filters'
import type { SystemManagementSearch } from '../search'
import type { Role, RolePermission } from '../types'
import { createRoleColumns } from './columns'
import { RoleForm } from './role-form'

export function RolesPage() {
  const search = useSearch({ from: '/_authenticated/system/roles/' })
  const navigate = useNavigate({ from: '/system/roles' })
  const [deleteRole, setDeleteRole] = useState<Role>()
  const createAccess = useCan({ resource: 'roles', action: 'create' })
  const editAccess = useCan({ resource: 'roles', action: 'edit' })
  const deleteAccess = useCan({ resource: 'roles', action: 'delete' })
  const rolesQuery = useList<Role>({
    resource: 'roles',
    pagination: { currentPage: search.page, pageSize: search.pageSize },
    sorters: [{ field: 'name', order: 'asc' }],
    filters: buildTextSearchFilters(search.q, ['name', 'key']),
  })
  const assignmentsQuery = useList<RolePermission>({
    resource: 'role_permissions',
    pagination: { mode: 'off' },
  })
  const { mutateAsync: deleteOne, mutation: deleteMutation } = useDelete<Role>()
  const permissionCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of assignmentsQuery.result.data) {
      counts.set(item.role_id, (counts.get(item.role_id) ?? 0) + 1)
    }
    return counts
  }, [assignmentsQuery.result.data])

  function updateSearch(patch: Partial<SystemManagementSearch>, reset = false) {
    void navigate({
      search: (previous) => ({
        ...previous,
        ...patch,
        ...(reset ? { page: 1 } : {}),
      }),
      replace: true,
    })
  }

  const columns = createRoleColumns({
    permissionCounts,
    canEdit: Boolean(editAccess.data?.can),
    canDelete: Boolean(deleteAccess.data?.can),
    onEdit: (role) => updateSearch({ panel: 'edit', id: role.id }),
    onDelete: setDeleteRole,
  })
  const { reactTable: table } = useRefineTable({
    data: rolesQuery.result.data,
    columns,
    getRowId: (row) => row.id,
    manualPagination: true,
    rowCount: rolesQuery.result.total ?? 0,
    refineCoreProps: {
      resource: 'roles',
      pagination: { mode: 'off' },
      queryOptions: { enabled: false },
    },
  })

  async function confirmDelete() {
    if (!deleteRole) return
    try {
      await deleteOne({ resource: 'roles', id: deleteRole.id })
      toast.success('角色已删除')
      setDeleteRole(undefined)
    } catch {
      toast.error('角色删除失败。已分配用户的角色需要先解除分配。')
    }
  }

  const formOpen = search.panel === 'create' || search.panel === 'edit'

  return (
    <AdminPage
      title='角色管理'
      description='维护角色并通过勾选方式配置权限；系统内置角色不可删除。'
    >
      <AdminFilterBar
        isFiltered={Boolean(search.q)}
        onReset={() => updateSearch({ q: undefined }, true)}
        actions={
          Boolean(createAccess.data?.can) && (
            <Button
              onClick={() => updateSearch({ panel: 'create', id: undefined })}
            >
              <Plus /> 新增角色
            </Button>
          )
        }
      >
        <label className='grid gap-1 text-sm'>
          名称或编码
          <Input
            className='w-64'
            placeholder='搜索角色名称、编码'
            value={search.q ?? ''}
            onChange={(event) =>
              updateSearch({ q: event.target.value || undefined }, true)
            }
          />
        </label>
      </AdminFilterBar>
      <AdminTable
        table={table}
        loading={rolesQuery.query.isLoading}
        error={rolesQuery.query.isError}
        onRetry={() => void rolesQuery.query.refetch()}
        total={rolesQuery.result.total ?? 0}
        page={search.page}
        pageSize={search.pageSize}
        onPageChange={(page) => updateSearch({ page })}
        onPageSizeChange={(pageSize) =>
          updateSearch(
            { pageSize: pageSize as SystemManagementSearch['pageSize'] },
            true
          )
        }
      />
      <RoleForm
        open={formOpen}
        action={search.panel === 'edit' ? 'edit' : 'create'}
        id={search.id}
        onClose={() => updateSearch({ panel: undefined, id: undefined })}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteRole)}
        onOpenChange={(open) => !open && setDeleteRole(undefined)}
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  )
}
