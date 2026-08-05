import { useState } from 'react'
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
import type { Permission } from '../types'
import { createPermissionColumns } from './columns'
import { PermissionForm } from './permission-form'

export function PermissionsPage() {
  const search = useSearch({ from: '/_authenticated/system/permissions/' })
  const navigate = useNavigate({ from: '/system/permissions' })
  const [deletePermission, setDeletePermission] = useState<Permission>()
  const createAccess = useCan({ resource: 'permissions', action: 'create' })
  const editAccess = useCan({ resource: 'permissions', action: 'edit' })
  const deleteAccess = useCan({ resource: 'permissions', action: 'delete' })
  const listQuery = useList<Permission>({
    resource: 'permissions',
    pagination: { currentPage: search.page, pageSize: search.pageSize },
    sorters: [
      { field: 'resource', order: 'asc' },
      { field: 'action', order: 'asc' },
    ],
    filters: buildTextSearchFilters(search.q, ['name', 'key', 'resource']),
  })
  const { mutateAsync: deleteOne, mutation: deleteMutation } =
    useDelete<Permission>()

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

  const columns = createPermissionColumns({
    canEdit: Boolean(editAccess.data?.can),
    canDelete: Boolean(deleteAccess.data?.can),
    onEdit: (permission) => updateSearch({ panel: 'edit', id: permission.id }),
    onDelete: setDeletePermission,
  })
  const { reactTable: table } = useRefineTable({
    data: listQuery.result.data,
    columns,
    getRowId: (row) => row.id,
    manualPagination: true,
    rowCount: listQuery.result.total ?? 0,
    refineCoreProps: {
      resource: 'permissions',
      pagination: { mode: 'off' },
      queryOptions: { enabled: false },
    },
  })

  async function confirmDelete() {
    if (!deletePermission) return
    try {
      await deleteOne({ resource: 'permissions', id: deletePermission.id })
      toast.success('权限已删除')
      setDeletePermission(undefined)
    } catch {
      toast.error('权限删除失败，请先解除角色或菜单中的引用。')
    }
  }

  const formOpen = search.panel === 'create' || search.panel === 'edit'

  return (
    <AdminPage
      title='权限管理'
      description='集中维护“资源.操作”权限键；系统权限不可删除或改键。'
    >
      <AdminFilterBar
        isFiltered={Boolean(search.q)}
        onReset={() => updateSearch({ q: undefined }, true)}
        actions={
          Boolean(createAccess.data?.can) && (
            <Button
              onClick={() => updateSearch({ panel: 'create', id: undefined })}
            >
              <Plus /> 新增权限
            </Button>
          )
        }
      >
        <label className='grid gap-1 text-sm'>
          名称、权限键或资源
          <Input
            className='w-72'
            placeholder='搜索权限'
            value={search.q ?? ''}
            onChange={(event) =>
              updateSearch({ q: event.target.value || undefined }, true)
            }
          />
        </label>
      </AdminFilterBar>
      <AdminTable
        table={table}
        loading={listQuery.query.isLoading}
        error={listQuery.query.isError}
        onRetry={() => void listQuery.query.refetch()}
        total={listQuery.result.total ?? 0}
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
      <PermissionForm
        open={formOpen}
        action={search.panel === 'edit' ? 'edit' : 'create'}
        id={search.id}
        onClose={() => updateSearch({ panel: undefined, id: undefined })}
      />
      <ConfirmDeleteDialog
        open={Boolean(deletePermission)}
        onOpenChange={(open) => !open && setDeletePermission(undefined)}
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  )
}
