import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as
  | string
  | undefined

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    '缺少 Supabase 环境变量。请运行 pnpm run setup，或配置 VITE_SUPABASE_URL 和 VITE_SUPABASE_PUBLISHABLE_KEY。'
  )
}

export const supabaseClient = createClient<Database>(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
  }
)
