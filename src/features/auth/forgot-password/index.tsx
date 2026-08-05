import { Link } from '@tanstack/react-router'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthLayout } from '../auth-layout'
import { ForgotPasswordForm } from './components/forgot-password-form'

export function ForgotPassword() {
  return (
    <AuthLayout>
      <Card className='gap-4'>
        <CardHeader>
          <CardTitle className='text-lg tracking-tight'>
            <h2>找回密码</h2>
          </CardTitle>
          <CardDescription>
            输入登录邮箱，我们会发送密码重置链接。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ForgotPasswordForm />
        </CardContent>
        <div className='pb-6 text-center text-sm'>
          <Link
            to='/sign-in'
            className='text-muted-foreground hover:text-primary underline underline-offset-4'
          >
            返回登录
          </Link>
        </div>
      </Card>
    </AuthLayout>
  )
}
