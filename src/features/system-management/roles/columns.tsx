import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Role } from '../types'

export function createRoleColumns({
  permissionCounts,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: {
  permissionCounts: Map<string, number>
  canEdit: boolean
  canDelete: boolean
  onEdit: (role: Role) => void
  onDelete: (role: Role) => void
}): ColumnDef<Role>[] {
  return [
    {
      accessorKey: 'name',
      header: '角色名称',
      meta: { label: '角色名称' },
      cell: ({ row }) => (
        <div className='space-y-1'>
          <div className='font-medium'>{row.original.name}</div>
          <div className='text-muted-foreground text-xs'>
            {row.original.key}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'description',
      header: '说明',
      meta: { label: '说明' },
      cell: ({ row }) => row.original.description || '—',
    },
    {
      id: 'permission_count',
      header: '权限数',
      meta: { label: '权限数' },
      cell: ({ row }) =>
        row.original.key === 'super_admin'
          ? '全部权限'
          : `${permissionCounts.get(row.original.id) ?? 0} 项`,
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
