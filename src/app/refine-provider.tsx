import type { PropsWithChildren } from 'react'
import type { QueryClient } from '@tanstack/react-query'
import { accessControlProvider } from '@/integrations/supabase/access-control-provider'
import { authProvider } from '@/integrations/supabase/auth-provider'
import { supabaseDataProvider } from '@/integrations/supabase/data-provider'
import { Refine } from '@refinedev/core'
import { notificationProvider } from './notification-provider'
import { refineResources } from './resource-registry'

type AppRefineProviderProps = PropsWithChildren<{
  queryClient: QueryClient
}>

export function AppRefineProvider({
  queryClient,
  children,
}: AppRefineProviderProps) {
  return (
    <Refine
      dataProvider={supabaseDataProvider}
      authProvider={authProvider}
      accessControlProvider={accessControlProvider}
      notificationProvider={notificationProvider}
      resources={refineResources}
      options={{
        disableTelemetry: true,
        reactQuery: { clientConfig: queryClient },
      }}
    >
      {children}
    </Refine>
  )
}
