import type { NotificationProvider } from '@refinedev/core'
import { toast } from 'sonner'

export const notificationProvider: NotificationProvider = {
  open: ({ key, message, description, type }) => {
    const content = description ? `${message}：${description}` : message
    if (type === 'success') toast.success(content, { id: key })
    else if (type === 'progress') toast.loading(content, { id: key })
    else toast.error(content, { id: key })
  },
  close: (key) => toast.dismiss(key),
}
