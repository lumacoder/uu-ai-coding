import { ConfirmDialog } from '@/components/confirm-dialog'

type ConfirmDeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  count?: number
  loading?: boolean
  onConfirm: () => void | Promise<void>
}

export function ConfirmDeleteDialog({
  open,
  onOpenChange,
  count = 1,
  loading,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={count > 1 ? `删除 ${count} 条记录` : '删除记录'}
      desc='删除后无法恢复，确定继续吗？'
      confirmText={loading ? '删除中…' : '确认删除'}
      cancelBtnText='取消'
      destructive
      isLoading={loading}
      handleConfirm={onConfirm}
    />
  )
}
