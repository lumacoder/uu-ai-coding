import { useOne } from '@refinedev/core'
import { Button } from '@/components/ui/button'
import { AdminDrawerForm, StatusBadge } from '@/components/admin'
import type { Supplier } from './types'

export function SupplierShow({
  open,
  id,
  onClose,
}: {
  open: boolean
  id: string
  onClose: () => void
}) {
  const { query } = useOne<Supplier>({
    resource: 'suppliers',
    id,
    queryOptions: { enabled: open && Boolean(id) },
  })
  const supplier = query.data?.data
  const fields = supplier
    ? [
        ['供应商名称', supplier.name],
        ['供应商编码', supplier.code],
        ['联系人', supplier.contact_name || '—'],
        ['手机号', supplier.phone || '—'],
        ['邮箱', supplier.email || '—'],
        ['城市', supplier.city || '—'],
        [
          '合同到期日',
          supplier.contract_expired_at
            ? new Date(supplier.contract_expired_at).toLocaleDateString('zh-CN')
            : '—',
        ],
        ['创建时间', new Date(supplier.created_at).toLocaleString('zh-CN')],
        ['备注', supplier.remark || '—'],
      ]
    : []

  return (
    <AdminDrawerForm
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
      title='供应商详情'
      description='只读查看供应商信息。'
      footer={
        <Button variant='outline' onClick={onClose}>
          关闭
        </Button>
      }
    >
      {query.isLoading ? (
        <div className='text-muted-foreground py-10 text-center'>正在加载…</div>
      ) : query.isError || !supplier ? (
        <div className='text-destructive py-10 text-center'>
          无法加载该供应商。
        </div>
      ) : (
        <dl className='grid gap-4 py-2 sm:grid-cols-2'>
          <div>
            <dt className='text-muted-foreground text-sm'>状态</dt>
            <dd className='mt-1'>
              <StatusBadge status={supplier.status} />
            </dd>
          </div>
          {fields.map(([label, value]) => (
            <div
              key={label}
              className={label === '备注' ? 'sm:col-span-2' : undefined}
            >
              <dt className='text-muted-foreground text-sm'>{label}</dt>
              <dd className='mt-1 break-words'>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </AdminDrawerForm>
  )
}
