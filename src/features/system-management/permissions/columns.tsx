import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Permission } from '../types'

const actionLabels: Record<string, string> = {
  list: '查看列表',
  show: '查看详情',
  create: '新增',
  edit: '编辑',
  delete: '删除',
  export: '导出',
}

export function createPermissionColumns({
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: {
  canEdit: boolean
  canDelete: boolean
  onEdit: (permission: Permission) => void
  onDelete: (permission: Permission) => void
}): ColumnDef<Permission>[] {
  return [
    {
      accessorKey: 'name',
      header: '权限名称',
      meta: { label: '权限名称' },
      cell: ({ row }) => (
        <span className='font-medium'>{row.original.name}</span>
      ),
    },
    {
      accessorKey: 'key',
      header: '权限键',
      meta: { label: '权限键' },
      cell: ({ row }) => <code className='text-xs'>{row.original.key}</code>,
    },
    {
      accessorKey: 'resource',
      header: '资源',
      meta: { label: '资源' },
    },
    {
      accessorKey: 'action',
      header: '操作',
      meta: { label: '操作' },
      cell: ({ row }) =>
        actionLabels[row.original.action] ?? row.original.action,
    },
    {
      accessorKey: 'is_system',
      header: '类型',
      meta: { label: '类型' },
      cell: ({ row }) => (
        <Badge variant={row.original.is_system ? 'secondary' : 'outline'}>
          {row.original.is_system ? '系统内置' : '自定义'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: '操作',
      enableHiding: false,
      cell: ({ row }) => (
        <div className='flex justify-end gap-1'>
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
          {canDelete && !row.original.is_system && (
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
