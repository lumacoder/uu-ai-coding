import type { ReactNode } from 'react'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { ThemeSwitch } from '@/components/theme-switch'

type AdminPageProps = {
  title: string
  description?: string
  actions?: ReactNode
  children: ReactNode
}

export function AdminPage({
  title,
  description,
  actions,
  children,
}: AdminPageProps) {
  return (
    <>
      <Header fixed>
        <div className='ms-auto flex items-center gap-2'>
          {actions}
          <ThemeSwitch />
        </div>
      </Header>
      <Main>
        <div className='mb-6 flex flex-wrap items-start justify-between gap-4'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
            {description && (
              <p className='text-muted-foreground mt-1'>{description}</p>
            )}
          </div>
        </div>
        {children}
      </Main>
    </>
  )
}
