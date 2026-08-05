import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

type AdminFilterBarProps = {
  children: ReactNode
  actions?: ReactNode
  isFiltered?: boolean
  onReset?: () => void
}

export function AdminFilterBar({
  children,
  actions,
  isFiltered,
  onReset,
}: AdminFilterBarProps) {
  return (
    <div className='mb-4 flex flex-wrap items-end gap-3'>
      {children}
      {isFiltered && onReset && (
        <Button variant='ghost' onClick={onReset}>
          <RotateCcw />
          重置筛选
        </Button>
      )}
      {actions && (
        <div className='ms-auto flex items-center gap-2'>{actions}</div>
      )}
    </div>
  )
}
