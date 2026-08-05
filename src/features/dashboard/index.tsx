import { Link } from '@tanstack/react-router'
import { ArrowRight, Building2, ShieldCheck, WandSparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'

export function Dashboard() {
  return (
    <>
      <Header>
        <div className='ms-auto'>
          <ThemeSwitch />
        </div>
      </Header>
      <Main>
        <div className='mb-8 max-w-3xl'>
          <h1 className='text-3xl font-bold tracking-tight'>工作台</h1>
          <p className='text-muted-foreground mt-2'>
            用固定资源模式交付管理模块，让 AI 专注业务字段和规则。
          </p>
        </div>
        <div className='grid gap-4 md:grid-cols-3'>
          <Card>
            <CardHeader>
              <Building2 className='text-primary size-6' />
              <CardTitle>供应商管理</CardTitle>
              <CardDescription>查看 v1 黄金 CRUD 示例。</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant='outline'>
                <Link
                  to='/suppliers'
                  search={{
                    page: 1,
                    pageSize: 20,
                    sort: 'created_at',
                    order: 'desc',
                  }}
                >
                  打开模块 <ArrowRight />
                </Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <ShieldCheck className='text-primary size-6' />
              <CardTitle>权限内置</CardTitle>
              <CardDescription>按钮权限与数据库 RLS 同时生效。</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <WandSparkles className='text-primary size-6' />
              <CardTitle>生成新资源</CardTitle>
              <CardDescription>
                运行 create:resource，再让 AI 补充字段与业务规则。
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </Main>
    </>
  )
}
