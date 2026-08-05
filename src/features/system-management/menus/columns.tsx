import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { MenuRecord } from '../types'

export function createMenuColumns({
  parentLabels,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: {
  parentLabels: Map<string, string>
  canEdit: boolean
  canDelete: boolean
  onEdit: (menu: MenuRecord) => void
  onDelete: (menu: MenuRecord) => void
}): ColumnDef<MenuRecord>[] {
  return [
    {
      accessorKey: 'label',
      header: '菜单名称',
      meta: { label: '菜单名称' },
      cell: ({ row }) => (
        <div className='space-y-1'>
          <div className='font-medium'>{row.original.label}</div>
          <div className='text-muted-foreground text-xs'>
            {row.original.key}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'path',
      header: '路由',
      meta: { label: '路由' },
      cell: ({ row }) => row.original.path || '菜单分组',
    },
    {
      accessorKey: 'parent_id',
      header: '上级菜单',
      meta: { label: '上级菜单' },
      cell: ({ row }) =>
        row.original.parent_id
          ? (parentLabels.get(row.original.parent_id) ?? '未知菜单')
          : '顶级菜单',
    },
    {
      accessorKey: 'permission_key',
      header: '可见权限',
      meta: { label: '可见权限' },
      cell: ({ row }) => row.original.permission_key || '登录用户可见',
    },
    {
      accessorKey: 'sort_order',
      header: '排序',
      meta: { label: '排序' },
    },
    {
      accessorKey: 'is_enabled',
      header: '状态',
      meta: { label: '状态' },
      cell: ({ row }) => (
        <Badge variant={row.original.is_enabled ? 'default' : 'outline'}>
          {row.original.is_enabled ? '启用' : '停用'}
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
              aria-label={`编辑 ${row.original.label}`}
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
              aria-label={`删除 ${row.original.label}`}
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
