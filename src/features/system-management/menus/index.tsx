import { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useCan, useDelete, useList } from '@refinedev/core'
import { useTable as useRefineTable } from '@refinedev/react-table'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { navigationQueryKey } from '@/hooks/use-navigation'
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
import type { MenuRecord } from '../types'
import { createMenuColumns } from './columns'
import { MenuForm } from './menu-form'

export function MenusPage() {
  const search = useSearch({ from: '/_authenticated/system/menus/' })
  const navigate = useNavigate({ from: '/system/menus' })
  const queryClient = useQueryClient()
  const [deleteMenu, setDeleteMenu] = useState<MenuRecord>()
  const createAccess = useCan({ resource: 'menus', action: 'create' })
  const editAccess = useCan({ resource: 'menus', action: 'edit' })
  const deleteAccess = useCan({ resource: 'menus', action: 'delete' })
  const listQuery = useList<MenuRecord>({
    resource: 'menus',
    pagination: { currentPage: search.page, pageSize: search.pageSize },
    sorters: [
      { field: 'sort_order', order: 'asc' },
      { field: 'label', order: 'asc' },
    ],
    filters: buildTextSearchFilters(search.q, ['label', 'key', 'path']),
  })
  const allMenusQuery = useList<MenuRecord>({
    resource: 'menus',
    pagination: { mode: 'off' },
  })
  const { mutateAsync: deleteOne, mutation: deleteMutation } =
    useDelete<MenuRecord>()
  const parentLabels = useMemo(
    () =>
      new Map(allMenusQuery.result.data.map((menu) => [menu.id, menu.label])),
    [allMenusQuery.result.data]
  )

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

  const columns = createMenuColumns({
    parentLabels,
    canEdit: Boolean(editAccess.data?.can),
    canDelete: Boolean(deleteAccess.data?.can),
    onEdit: (menu) => updateSearch({ panel: 'edit', id: menu.id }),
    onDelete: setDeleteMenu,
  })
  const { reactTable: table } = useRefineTable({
    data: listQuery.result.data,
    columns,
    getRowId: (row) => row.id,
    manualPagination: true,
    rowCount: listQuery.result.total ?? 0,
    refineCoreProps: {
      resource: 'menus',
      pagination: { mode: 'off' },
      queryOptions: { enabled: false },
    },
  })

  async function confirmDelete() {
    if (!deleteMenu) return
    try {
      await deleteOne({ resource: 'menus', id: deleteMenu.id })
      await queryClient.invalidateQueries({ queryKey: navigationQueryKey })
      toast.success('菜单已删除')
      setDeleteMenu(undefined)
    } catch {
      toast.error('菜单删除失败，请先移除下级菜单。')
    }
  }

  const formOpen = search.panel === 'create' || search.panel === 'edit'

  return (
    <AdminPage
      title='菜单管理'
      description='配置侧边栏名称、层级、图标、排序、状态和可见权限。'
    >
      <AdminFilterBar
        isFiltered={Boolean(search.q)}
        onReset={() => updateSearch({ q: undefined }, true)}
        actions={
          Boolean(createAccess.data?.can) && (
            <Button
              onClick={() => updateSearch({ panel: 'create', id: undefined })}
            >
              <Plus /> 新增菜单
            </Button>
          )
        }
      >
        <label className='grid gap-1 text-sm'>
          名称、编码或路由
          <Input
            className='w-72'
            placeholder='搜索菜单'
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
      <MenuForm
        open={formOpen}
        action={search.panel === 'edit' ? 'edit' : 'create'}
        id={search.id}
        onClose={() => updateSearch({ panel: undefined, id: undefined })}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleteMenu)}
        onOpenChange={(open) => !open && setDeleteMenu(undefined)}
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  )
}
