import { useEffect } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { clearPermissionCache } from '@/integrations/supabase/permissions'
import { type HttpError, useOne } from '@refinedev/core'
import { useForm } from '@refinedev/react-hook-form'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AdminDrawerForm } from '@/components/admin'
import type { Permission } from '../types'

const permissionActions = [
  'list',
  'show',
  'create',
  'edit',
  'delete',
  'export',
] as const

const permissionFormSchema = z.object({
  name: z.string().trim().min(1, '请输入权限名称').max(60),
  resource: z
    .string()
    .regex(/^[a-z][a-z0-9_]*$/, '使用小写字母、数字和下划线，并以字母开头'),
  action: z.enum(permissionActions, { error: '请选择操作' }),
  description: z.string().trim().max(300).optional(),
})

type PermissionFormValues = z.infer<typeof permissionFormSchema>

const emptyPermission: PermissionFormValues = {
  name: '',
  resource: '',
  action: 'list',
  description: '',
}

const actions = [
  { value: 'list', label: '查看列表' },
  { value: 'show', label: '查看详情' },
  { value: 'create', label: '新增' },
  { value: 'edit', label: '编辑' },
  { value: 'delete', label: '删除' },
  { value: 'export', label: '导出' },
] as const

export function PermissionForm({
  open,
  action,
  id,
  onClose,
}: {
  open: boolean
  action: 'create' | 'edit'
  id?: string
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const recordQuery = useOne<Permission>({
    resource: 'permissions',
    id: id ?? '',
    queryOptions: { enabled: open && action === 'edit' && Boolean(id) },
  })
  const form = useForm<Permission, HttpError, PermissionFormValues>({
    resolver: zodResolver(permissionFormSchema),
    defaultValues: emptyPermission,
    refineCoreProps: {
      resource: 'permissions',
      action,
      id,
      redirect: false,
      queryOptions: { enabled: false },
      onMutationSuccess: () => {
        clearPermissionCache()
        void queryClient.invalidateQueries()
        toast.success(action === 'create' ? '权限已创建' : '权限已更新')
        onClose()
      },
    },
  })
  const record = recordQuery.query.data?.data
  const saving = form.refineCore.mutation.isPending
  const { reset } = form

  useEffect(() => {
    if (!open) return
    if (action === 'create') {
      reset(emptyPermission)
      return
    }
    if (record) {
      reset({
        name: record.name,
        resource: record.resource,
        action: record.action as PermissionFormValues['action'],
        description: record.description ?? '',
      })
    }
  }, [action, open, record, reset])

  async function onSubmit(values: PermissionFormValues) {
    const resource = record?.is_system ? record.resource : values.resource
    const permissionAction = record?.is_system
      ? (record.action as PermissionFormValues['action'])
      : values.action

    await form.refineCore.onFinish({
      ...values,
      resource,
      action: permissionAction,
      description: values.description || null,
      key: `${resource}.${permissionAction}`,
    } as unknown as PermissionFormValues)
  }

  return (
    <AdminDrawerForm
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
      title={action === 'create' ? '新增权限' : '编辑权限'}
      description='权限键由“资源.操作”自动生成；系统内置权限只允许修改显示信息。'
      dirty={form.formState.isDirty}
      saving={saving}
      footer={(requestClose) => (
        <div className='flex justify-end gap-2'>
          <Button variant='outline' onClick={requestClose} disabled={saving}>
            取消
          </Button>
          <Button onClick={form.handleSubmit(onSubmit)} disabled={saving}>
            {saving ? <Loader2 className='animate-spin' /> : <Save />}
            保存
          </Button>
        </div>
      )}
    >
      {action === 'edit' && recordQuery.query.isLoading ? (
        <div className='text-muted-foreground py-10 text-center'>正在加载…</div>
      ) : (
        <Form {...form}>
          <form className='grid gap-4' onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>权限名称 *</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='resource'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>资源编码 *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='customers'
                      readOnly={record?.is_system}
                      aria-readonly={record?.is_system}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='action'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>操作 *</FormLabel>
                  {record?.is_system ? (
                    <FormControl>
                      <Input
                        value={
                          actions.find((item) => item.value === field.value)
                            ?.label ?? field.value
                        }
                        readOnly
                        aria-readonly
                      />
                    </FormControl>
                  ) : (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='请选择操作' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {actions.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='bg-muted rounded-md px-3 py-2 text-sm'>
              权限键：
              <code>
                {record?.is_system
                  ? `${record.resource}.${record.action}`
                  : `${form.watch('resource') || 'resource'}.${form.watch('action')}`}
              </code>
            </div>
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>说明</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <button type='submit' className='hidden' />
          </form>
        </Form>
      )}
    </AdminDrawerForm>
  )
}
