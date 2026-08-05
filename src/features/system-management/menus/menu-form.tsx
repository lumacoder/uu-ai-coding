import { useEffect } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { type HttpError, useList, useOne } from '@refinedev/core'
import { useForm } from '@refinedev/react-hook-form'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
import { navigationQueryKey } from '@/hooks/use-navigation'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
import { AdminDrawerForm } from '@/components/admin'
import { navigationIconOptions } from '@/components/layout/navigation-icons'
import type { MenuRecord, Permission } from '../types'

const menuFormSchema = z
  .object({
    label: z.string().trim().min(1, '请输入菜单名称').max(60),
    key: z
      .string()
      .regex(/^[a-z][a-z0-9_]*$/, '使用小写字母、数字和下划线，并以字母开头'),
    path: z
      .string()
      .trim()
      .refine((value) => !value || value.startsWith('/'), '路由必须以 / 开头'),
    icon: z.string().min(1),
    parentId: z.string().optional(),
    permissionKey: z.string().optional(),
    sortOrder: z.number().int().min(0).max(9999),
    isEnabled: z.boolean(),
  })
  .superRefine((values, context) => {
    if (values.parentId && !values.path) {
      context.addIssue({
        code: 'custom',
        path: ['path'],
        message: '子菜单必须填写目标路由',
      })
    }
  })

type MenuFormValues = z.infer<typeof menuFormSchema>

const emptyMenu: MenuFormValues = {
  label: '',
  key: '',
  path: '',
  icon: 'circle',
  parentId: undefined,
  permissionKey: undefined,
  sortOrder: 100,
  isEnabled: true,
}

export function MenuForm({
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
  const recordQuery = useOne<MenuRecord>({
    resource: 'menus',
    id: id ?? '',
    queryOptions: { enabled: open && action === 'edit' && Boolean(id) },
  })
  const menusQuery = useList<MenuRecord>({
    resource: 'menus',
    pagination: { mode: 'off' },
    sorters: [{ field: 'sort_order', order: 'asc' }],
    queryOptions: { enabled: open },
  })
  const permissionsQuery = useList<Permission>({
    resource: 'permissions',
    pagination: { mode: 'off' },
    sorters: [{ field: 'key', order: 'asc' }],
    queryOptions: { enabled: open },
  })
  const form = useForm<MenuRecord, HttpError, MenuFormValues>({
    resolver: zodResolver(menuFormSchema),
    defaultValues: emptyMenu,
    refineCoreProps: {
      resource: 'menus',
      action,
      id,
      redirect: false,
      queryOptions: { enabled: false },
      onMutationSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: navigationQueryKey })
        toast.success(action === 'create' ? '菜单已创建' : '菜单已更新')
        onClose()
      },
    },
  })
  const record = recordQuery.query.data?.data
  const saving = form.refineCore.mutation.isPending
  const { reset } = form
  const rootMenus = menusQuery.result.data.filter(
    (menu) => menu.parent_id === null && menu.id !== id
  )

  useEffect(() => {
    if (!open) return
    if (action === 'create') {
      reset(emptyMenu)
      return
    }
    if (record) {
      reset({
        label: record.label,
        key: record.key,
        path: record.path ?? '',
        icon: record.icon,
        parentId: record.parent_id ?? undefined,
        permissionKey: record.permission_key ?? undefined,
        sortOrder: record.sort_order,
        isEnabled: record.is_enabled,
      })
    }
  }, [action, open, record, reset])

  async function onSubmit(values: MenuFormValues) {
    await form.refineCore.onFinish({
      label: values.label,
      key: values.key,
      path: values.path || null,
      icon: values.icon,
      parent_id: values.parentId || null,
      permission_key: values.permissionKey || null,
      sort_order: values.sortOrder,
      is_enabled: values.isEnabled,
    } as unknown as MenuFormValues)
  }

  const systemLocked = Boolean(record?.is_system)

  return (
    <AdminDrawerForm
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
      title={action === 'create' ? '新增菜单' : '编辑菜单'}
      description='顶级菜单可以是页面或分组；子菜单必须填写已存在的前端路由。'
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
              name='label'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>菜单名称 *</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='key'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>菜单编码 *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='customer_reports'
                      disabled={systemLocked}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='parentId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>上级菜单</FormLabel>
                  <Select
                    value={field.value ?? 'root'}
                    onValueChange={(value) =>
                      field.onChange(value === 'root' ? undefined : value)
                    }
                    disabled={systemLocked}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='root'>顶级菜单</SelectItem>
                      {rootMenus.map((menu) => (
                        <SelectItem key={menu.id} value={menu.id}>
                          {menu.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='path'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>目标路由</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='/customers'
                      disabled={systemLocked}
                      {...field}
                    />
                  </FormControl>
                  <p className='text-muted-foreground text-sm'>
                    顶级分组可留空；配置路由不会自动生成对应页面。
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='grid gap-4 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='icon'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>图标</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {navigationIconOptions.map((icon) => (
                          <SelectItem key={icon.value} value={icon.value}>
                            {icon.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='sortOrder'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>排序</FormLabel>
                    <FormControl>
                      <Input
                        type='number'
                        min={0}
                        max={9999}
                        value={field.value}
                        onChange={(event) =>
                          field.onChange(Number(event.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name='permissionKey'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>可见权限</FormLabel>
                  <Select
                    value={field.value ?? 'authenticated'}
                    onValueChange={(value) =>
                      field.onChange(
                        value === 'authenticated' ? undefined : value
                      )
                    }
                    disabled={systemLocked}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='authenticated'>
                        登录用户可见
                      </SelectItem>
                      {permissionsQuery.result.data.map((permission) => (
                        <SelectItem key={permission.id} value={permission.key}>
                          {permission.key} · {permission.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='isEnabled'
              render={({ field }) => (
                <FormItem className='flex items-center gap-3 rounded-md border p-3'>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(value) =>
                        field.onChange(Boolean(value))
                      }
                      disabled={systemLocked}
                    />
                  </FormControl>
                  <div>
                    <FormLabel>启用菜单</FormLabel>
                    <p className='text-muted-foreground text-sm'>
                      停用后不会出现在侧边栏和命令菜单中。
                    </p>
                  </div>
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
