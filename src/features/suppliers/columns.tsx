/* eslint-disable react-refresh/only-export-components -- column factories are consumed by TanStack Table */
import type { ColumnDef } from '@tanstack/react-table'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { StatusBadge } from '@/components/admin'
import type { Supplier } from './types'

type SortField = 'name' | 'code' | 'city' | 'status' | 'created_at'

type SupplierColumnsOptions = {
  sort: SortField
  order: 'asc' | 'desc'
  onSort: (field: SortField) => void
  onShow: (supplier: Supplier) => void
  onEdit: (supplier: Supplier) => void
  onDelete: (supplier: Supplier) => void
  canEdit: boolean
  canDelete: boolean
}

function SortHeader({
  field,
  label,
  sort,
  order,
  onSort,
}: {
  field: SortField
  label: string
  sort: SortField
  order: 'asc' | 'desc'
  onSort: (field: SortField) => void
}) {
  const Icon =
    sort !== field ? ArrowUpDown : order === 'asc' ? ArrowUp : ArrowDown
  return (
    <Button variant='ghost' size='sm' onClick={() => onSort(field)}>
      {label} <Icon className='size-3.5' />
    </Button>
  )
}

export function createSupplierColumns({
  sort,
  order,
  onSort,
  onShow,
  onEdit,
  onDelete,
  canEdit,
  canDelete,
}: SupplierColumnsOptions): ColumnDef<Supplier>[] {
  return [
    {
      id: 'select',
      enableHiding: false,
      header: ({ table }) => (
        <Checkbox
          aria-label='选择当前页全部记录'
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          aria-label={`选择 ${row.original.name}`}
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
    },
    {
      accessorKey: 'name',
      meta: { label: '供应商名称' },
      header: () => (
        <SortHeader
          field='name'
          label='供应商名称'
          {...{ sort, order, onSort }}
        />
      ),
      cell: ({ row }) => (
        <span className='font-medium'>{row.original.name}</span>
      ),
    },
    {
      accessorKey: 'code',
      meta: { label: '编码' },
      header: () => (
        <SortHeader field='code' label='编码' {...{ sort, order, onSort }} />
      ),
    },
    {
      accessorKey: 'contact_name',
      meta: { label: '联系人' },
      header: '联系人',
      cell: ({ row }) => row.original.contact_name || '—',
    },
    {
      accessorKey: 'phone',
      meta: { label: '手机号' },
      header: '手机号',
      cell: ({ row }) => row.original.phone || '—',
    },
    {
      accessorKey: 'city',
      meta: { label: '城市' },
      header: () => (
        <SortHeader field='city' label='城市' {...{ sort, order, onSort }} />
      ),
      cell: ({ row }) => row.original.city || '—',
    },
    {
      accessorKey: 'status',
      meta: { label: '状态' },
      header: () => (
        <SortHeader field='status' label='状态' {...{ sort, order, onSort }} />
      ),
      cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
      accessorKey: 'created_at',
      meta: { label: '创建时间' },
      header: () => (
        <SortHeader
          field='created_at'
          label='创建时间'
          {...{ sort, order, onSort }}
        />
      ),
      cell: ({ row }) =>
        new Date(row.original.created_at).toLocaleString('zh-CN'),
    },
    {
      id: 'actions',
      enableHiding: false,
      header: '操作',
      cell: ({ row }) => (
        <div className='flex justify-end gap-1'>
          <Button
            variant='ghost'
            size='icon'
            aria-label={`查看 ${row.original.name}`}
            onClick={() => onShow(row.original)}
          >
            <Eye />
          </Button>
          {canEdit && (
            <Button
              variant='ghost'
              size='icon'
              aria-label={`编辑 ${row.original.name}`}
              onClick={() => onEdit(row.original)}
            >
              <Pencil />
            </Button>
          )}
          {canDelete && (
            <Button
              variant='ghost'
              size='icon'
              className='text-destructive'
              aria-label={`删除 ${row.original.name}`}
              onClick={() => onDelete(row.original)}
            >
              <Trash2 />
            </Button>
          )}
        </div>
      ),
    },
  ]
}
