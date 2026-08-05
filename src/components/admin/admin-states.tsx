import { AlertCircle, Inbox, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function AdminLoadingState() {
  return (
    <div className='text-muted-foreground flex min-h-48 items-center justify-center gap-2'>
      <Loader2 className='animate-spin' /> 正在加载…
    </div>
  )
}

export function AdminEmptyState({
  message = '暂无数据',
}: {
  message?: string
}) {
  return (
    <div className='text-muted-foreground flex min-h-48 flex-col items-center justify-center gap-2'>
      <Inbox className='size-8' />
      <span>{message}</span>
    </div>
  )
}

export function AdminErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className='text-muted-foreground flex min-h-48 flex-col items-center justify-center gap-3'>
      <AlertCircle className='text-destructive size-8' />
      <span>数据加载失败，请稍后重试。</span>
      {onRetry && (
        <Button variant='outline' onClick={onRetry}>
          重新加载
        </Button>
      )}
    </div>
  )
}
