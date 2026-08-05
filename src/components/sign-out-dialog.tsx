import { useLocation, useNavigate } from '@tanstack/react-router'
import { useLogout } from '@refinedev/core'
import { ConfirmDialog } from '@/components/confirm-dialog'

interface SignOutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SignOutDialog({ open, onOpenChange }: SignOutDialogProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { mutateAsync: logout, isPending } = useLogout()

  const handleSignOut = async () => {
    const currentPath = location.href
    const result = await logout({ redirectPath: false })
    if (!result.success) return
    await navigate({
      to: '/sign-in',
      search: { redirect: currentPath },
      replace: true,
    })
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title='退出登录'
      desc='确定退出当前账号吗？再次访问系统时需要重新登录。'
      confirmText={isPending ? '退出中…' : '退出'}
      cancelBtnText='取消'
      destructive
      isLoading={isPending}
      handleConfirm={handleSignOut}
      className='sm:max-w-sm'
    />
  )
}
