import type { AccessControlProvider } from '@refinedev/core'
import { canAccess } from './permissions'

export const accessControlProvider: AccessControlProvider = {
  can: async ({ resource, action }) => {
    if (!resource || resource === 'dashboard') return { can: true }

    try {
      const can = await canAccess(resource, action)
      return {
        can,
        reason: can ? undefined : '当前账号没有此操作权限。',
      }
    } catch {
      return { can: false, reason: '暂时无法校验权限。' }
    }
  },
  options: {
    buttons: {
      enableAccessControl: true,
      hideIfUnauthorized: true,
    },
  },
}
