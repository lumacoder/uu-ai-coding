import { type ReactNode, useEffect, useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { ConfirmDialog } from '@/components/confirm-dialog'

type AdminDrawerFormProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode | ((requestClose: () => void) => ReactNode)
  dirty?: boolean
  saving?: boolean
}

export function AdminDrawerForm({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  dirty,
  saving,
}: AdminDrawerFormProps) {
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false)

  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function requestClose() {
    if (dirty && !saving) {
      setConfirmCloseOpen(true)
      return
    }
    onOpenChange(false)
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      requestClose()
      return
    }
    onOpenChange(true)
  }

  return (
    <>
      <Sheet open={open} onOpenChange={handleOpenChange}>
        <SheetContent className='w-full overflow-y-auto sm:max-w-xl'>
          <SheetHeader>
            <SheetTitle>{title}</SheetTitle>
            {description && <SheetDescription>{description}</SheetDescription>}
          </SheetHeader>
          <div className='flex-1 px-4'>{children}</div>
          {footer && (
            <SheetFooter>
              {typeof footer === 'function' ? footer(requestClose) : footer}
            </SheetFooter>
          )}
        </SheetContent>
      </Sheet>
      <ConfirmDialog
        open={confirmCloseOpen}
        onOpenChange={setConfirmCloseOpen}
        title='放弃未保存的修改？'
        desc='当前表单内容尚未保存，关闭后将丢失。'
        cancelBtnText='继续编辑'
        confirmText='放弃修改'
        destructive
        handleConfirm={() => {
          setConfirmCloseOpen(false)
          onOpenChange(false)
        }}
      />
    </>
  )
}
