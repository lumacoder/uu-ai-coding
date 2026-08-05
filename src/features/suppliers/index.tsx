import { useMemo, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { RowSelectionState, VisibilityState } from '@tanstack/react-table'
import { supabaseDataProvider } from '@/integrations/supabase/data-provider'
import { useCan, useDeleteMany, useList } from '@refinedev/core'
import { useTable as useRefineTable } from '@refinedev/react-table'
import { Download, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AdminFilterBar,
  AdminPage,
  AdminTable,
  ConfirmDeleteDialog,
} from '@/components/admin'
import { createSupplierColumns } from './columns'
import { downloadSuppliersCsv } from './csv'
import { buildSupplierFilters } from './filters'
import type { SupplierSearch } from './search'
import { SupplierForm } from './supplier-form'
import { SupplierShow } from './supplier-show'
import type { Supplier } from './types'

export function SuppliersPage() {
  const search = useSearch({ from: '/_authenticated/suppliers/' })
  const navigate = useNavigate({ from: '/suppliers' })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [deleteIds, setDeleteIds] = useState<string[]>([])
  const filters = useMemo(() => buildSupplierFilters(search), [search])

  const createAccess = useCan({ resource: 'suppliers', action: 'create' })
  const editAccess = useCan({ resource: 'suppliers', action: 'edit' })
  const deleteAccess = useCan({ resource: 'suppliers', action: 'delete' })
  const exportAccess = useCan({ resource: 'suppliers', action: 'export' })

  const { result, query } = useList<Supplier>({
    resource: 'suppliers',
    pagination: { currentPage: search.page, pageSize: search.pageSize },
    sorters: [{ field: search.sort, order: search.order }],
    filters,
  })
  const { mutateAsync: deleteMany, mutation: deleteMutation } =
    useDeleteMany<Supplier>()

  function updateSearch(patch: Partial<SupplierSearch>, resetPage = false) {
    void navigate({
      search: (previous) => ({
        ...previous,
        ...patch,
        ...(resetPage ? { page: 1 } : {}),
      }),
      replace: true,
    })
  }

  function openPanel(panel: 'create' | 'edit' | 'show', id?: string) {
    updateSearch({ panel, id })
  }

  function closePanel() {
    updateSearch({ panel: undefined, id: undefined })
  }

  function handleSort(field: SupplierSearch['sort']) {
    updateSearch(
      {
        sort: field,
        order: search.sort === field && search.order === 'asc' ? 'desc' : 'asc',
      },
      true
    )
  }

  const columns = createSupplierColumns({
    sort: search.sort,
    order: search.order,
    onSort: handleSort,
    onShow: (supplier) => openPanel('show', supplier.id),
    onEdit: (supplier) => openPanel('edit', supplier.id),
    onDelete: (supplier) => setDeleteIds([supplier.id]),
    canEdit: Boolean(editAccess.data?.can),
    canDelete: Boolean(deleteAccess.data?.can),
  })

  // The adapter receives the URL-controlled Refine result. Its internal query
  // is disabled so the page keeps one request and one source of URL state.
  const { reactTable: table } = useRefineTable<Supplier>({
    data: result.data,
    columns,
    getRowId: (row) => row.id,
    manualPagination: true,
    manualSorting: true,
    rowCount: result.total ?? 0,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    state: { rowSelection, columnVisibility },
    refineCoreProps: {
      resource: 'suppliers',
      syncWithLocation: false,
      pagination: { mode: 'off' },
      queryOptions: { enabled: false },
    },
  })

  const selectedIds = table
    .getSelectedRowModel()
    .rows.map((row) => row.original.id)
  const isFiltered = Boolean(
    search.q ||
      search.city ||
      search.status ||
      search.createdFrom ||
      search.createdTo
  )

  async function confirmDelete() {
    if (!deleteIds.length) return
    await deleteMany({
      resource: 'suppliers',
      ids: deleteIds,
      errorNotification: {
        message: '删除失败',
        description: '记录未被删除，请检查权限后重试。',
        type: 'error',
      },
    })
    toast.success(`已删除 ${deleteIds.length} 条记录`)
    setDeleteIds([])
    setRowSelection({})
  }

  async function exportCsv() {
    try {
      const response = await supabaseDataProvider.getList<Supplier>({
        resource: 'suppliers',
        pagination: { mode: 'off' },
        sorters: [{ field: search.sort, order: search.order }],
        filters,
      })
      downloadSuppliersCsv(response.data)
      toast.success(`已导出 ${response.data.length} 条记录`)
    } catch {
      toast.error('导出失败，请稍后重试。')
    }
  }

  return (
    <AdminPage
      title='供应商管理'
      description='管理供应商档案、合作状态和合同信息。'
    >
      <AdminFilterBar
        isFiltered={isFiltered}
        onReset={() =>
          updateSearch(
            {
              q: undefined,
              city: undefined,
              status: undefined,
              createdFrom: undefined,
              createdTo: undefined,
            },
            true
          )
        }
        actions={
          <>
            {Boolean(deleteAccess.data?.can) && selectedIds.length > 0 && (
              <Button
                variant='destructive'
                onClick={() => setDeleteIds(selectedIds)}
              >
                <Trash2 /> 批量删除 ({selectedIds.length})
              </Button>
            )}
            {Boolean(exportAccess.data?.can) && (
              <Button variant='outline' onClick={exportCsv}>
                <Download /> 导出 CSV
              </Button>
            )}
            {Boolean(createAccess.data?.can) && (
              <Button onClick={() => openPanel('create')}>
                <Plus /> 新增供应商
              </Button>
            )}
          </>
        }
      >
        <label className='grid gap-1 text-sm'>
          名称或编码
          <Input
            className='w-52'
            placeholder='搜索名称、编码'
            value={search.q ?? ''}
            onChange={(event) =>
              updateSearch({ q: event.target.value || undefined }, true)
            }
          />
        </label>
        <label className='grid gap-1 text-sm'>
          城市
          <Input
            className='w-36'
            value={search.city ?? ''}
            onChange={(event) =>
              updateSearch({ city: event.target.value || undefined }, true)
            }
          />
        </label>
        <label className='grid gap-1 text-sm'>
          状态
          <Select
            value={search.status ?? 'all'}
            onValueChange={(value) =>
              updateSearch(
                {
                  status:
                    value === 'all'
                      ? undefined
                      : (value as SupplierSearch['status']),
                },
                true
              )
            }
          >
            <SelectTrigger className='w-32'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>全部</SelectItem>
              <SelectItem value='pending'>待审核</SelectItem>
              <SelectItem value='active'>合作中</SelectItem>
              <SelectItem value='suspended'>已暂停</SelectItem>
              <SelectItem value='terminated'>已终止</SelectItem>
            </SelectContent>
          </Select>
        </label>
        <label className='grid gap-1 text-sm'>
          创建日期从
          <Input
            type='date'
            value={search.createdFrom ?? ''}
            onChange={(event) =>
              updateSearch(
                { createdFrom: event.target.value || undefined },
                true
              )
            }
          />
        </label>
        <label className='grid gap-1 text-sm'>
          到
          <Input
            type='date'
            value={search.createdTo ?? ''}
            onChange={(event) =>
              updateSearch({ createdTo: event.target.value || undefined }, true)
            }
          />
        </label>
      </AdminFilterBar>

      <AdminTable
        table={table}
        loading={query.isLoading}
        error={query.isError}
        onRetry={() => void query.refetch()}
        total={result.total ?? 0}
        page={search.page}
        pageSize={search.pageSize}
        onPageChange={(page) => updateSearch({ page })}
        onPageSizeChange={(pageSize) =>
          updateSearch({ pageSize: pageSize as 10 | 20 | 50 | 100, page: 1 })
        }
      />

      {search.panel === 'create' && (
        <SupplierForm open action='create' onClose={closePanel} />
      )}
      {search.panel === 'edit' && search.id && (
        <SupplierForm open action='edit' id={search.id} onClose={closePanel} />
      )}
      {search.panel === 'show' && search.id && (
        <SupplierShow open id={search.id} onClose={closePanel} />
      )}
      <ConfirmDeleteDialog
        open={deleteIds.length > 0}
        onOpenChange={(open) => !open && setDeleteIds([])}
        count={deleteIds.length}
        loading={deleteMutation.isPending}
        onConfirm={confirmDelete}
      />
    </AdminPage>
  )
}
