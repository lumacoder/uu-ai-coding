import type { AuthProvider } from '@refinedev/core'
import { supabaseClient } from './client'
import { clearPermissionCache, getPermissionKeys } from './permissions'

type LoginParams = {
  email: string
  password: string
}

type EmailParams = {
  email: string
}

type PasswordParams = {
  password: string
}

export type UserIdentity = {
  id: string
  name: string
  email: string
  avatar?: string
}

function authError(message: string) {
  return new Error(message)
}

export const authProvider: AuthProvider = {
  login: async ({ email, password }: LoginParams) => {
    const { error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return {
        success: false,
        error: authError('邮箱或密码错误，请检查后重试。'),
      }
    }

    clearPermissionCache()
    return { success: true }
  },

  logout: async () => {
    const { error } = await supabaseClient.auth.signOut()
    clearPermissionCache()
    return error
      ? { success: false, error: authError('退出失败，请稍后重试。') }
      : { success: true }
  },

  check: async () => {
    const {
      data: { session },
      error,
    } = await supabaseClient.auth.getSession()

    if (error || !session) {
      return {
        authenticated: false,
        logout: true,
        redirectTo: '/sign-in',
        error: error ? authError('登录状态已失效。') : undefined,
      }
    }

    return { authenticated: true }
  },

  onError: async (error: Error & { statusCode?: number; status?: number }) => {
    const status = error?.statusCode ?? error?.status
    if (status === 401) {
      clearPermissionCache()
      return {
        logout: true,
        redirectTo: '/sign-in',
        error: authError('登录状态已失效。'),
      }
    }
    return { error: error ?? authError('请求失败，请稍后重试。') }
  },

  forgotPassword: async ({ email }: EmailParams) => {
    const redirectTo = `${window.location.origin}/reset-password`
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
      redirectTo,
    })

    if (error) {
      return {
        success: false,
        error: authError('暂时无法发送重置邮件，请稍后重试。'),
      }
    }

    return { success: true }
  },

  updatePassword: async ({ password }: PasswordParams) => {
    const { error } = await supabaseClient.auth.updateUser({ password })
    if (error) {
      return {
        success: false,
        error: authError('密码更新失败，请重新打开重置链接后再试。'),
      }
    }
    await supabaseClient.auth.signOut({ scope: 'local' })
    clearPermissionCache()
    return { success: true }
  },

  getPermissions: async () => getPermissionKeys(),

  getIdentity: async (): Promise<UserIdentity | null> => {
    const {
      data: { user },
    } = await supabaseClient.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .maybeSingle()

    return {
      id: user.id,
      email: user.email ?? '',
      name:
        profile?.display_name ||
        user.user_metadata.display_name ||
        user.email?.split('@')[0] ||
        '当前用户',
    }
  },
}
