import { useQuery } from '@tanstack/react-query'
import { supabaseClient } from '@/integrations/supabase/client'
import type { Database } from '@/integrations/supabase/database.types'

export type NavigationRecord =
  Database['public']['Functions']['current_user_navigation']['Returns'][number]

export const navigationQueryKey = ['current-user-navigation'] as const

export function useNavigation() {
  return useQuery({
    queryKey: navigationQueryKey,
    queryFn: async () => {
      const { data, error } = await supabaseClient.rpc(
        'current_user_navigation'
      )
      if (error) throw error
      return data
    },
    staleTime: 60_000,
  })
}
