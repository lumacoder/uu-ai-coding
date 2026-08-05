import { z } from 'zod'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { supabaseClient } from '@/integrations/supabase/client'
import { SignIn } from '@/features/auth/sign-in'

const searchSchema = z.object({
  redirect: z.string().optional(),
})

export const Route = createFileRoute('/(auth)/sign-in')({
  validateSearch: searchSchema,
  beforeLoad: async () => {
    const {
      data: { session },
    } = await supabaseClient.auth.getSession()
    if (session) throw redirect({ to: '/', replace: true })
  },
  component: SignIn,
})
