import { Badge } from '@/components/ui/badge'

const statusLabels = {
  pending: '待审核',
  active: '合作中',
  suspended: '已暂停',
  terminated: '已终止',
} as const

type Status = keyof typeof statusLabels

export function StatusBadge({ status }: { status: string }) {
  const variant =
    status === 'active'
      ? 'default'
      : status === 'pending'
        ? 'secondary'
        : 'outline'

  return (
    <Badge variant={variant}>{statusLabels[status as Status] ?? status}</Badge>
  )
}
