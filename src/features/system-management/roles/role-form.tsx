import { useEffect, useMemo } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { supabaseClient } from '@/integrations/supabase/client'
import { clearPermissionCache } from '@/integrations/supabase/permissions'
import { type HttpError, useList, useOne } from '@refinedev/core'
import { useForm } from '@refinedev/react-hook-form'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'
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
import { Textarea } from '@/components/ui/textarea'
import { AdminDrawerForm } from '@/components/admin'
import type { Permission, Role, RolePermission } from '../types'

const roleFormSchema = z.object({
  key: z
    .string()
    .regex(/^[a-z][a-z0-9_]*$/, '使用小写字母、数字和下划线，并以字母开头'),
  name: z.string().trim().min(1, '请输入角色名称').max(60),
  description: z.string().trim().max(300).optional(),
  permissionKeys: z.array(z.string()),
})

type RoleFormValues = z.infer<typeof roleFormSchema>

const emptyRole: RoleFormValues = {
  key: '',
  name: '',
  description: '',
  permissionKeys: [],
}

const resourceLabels: Record<string, string> = {
  suppliers: '供应商管理',
  roles: '角色管理',
  permissions: '权限管理',
  menus: '菜单管理',
}

export function RoleForm({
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
  const roleQuery = useOne<Role>({
    resource: 'roles',
    id: id ?? '',
    queryOptions: { enabled: open && action === 'edit' && Boolean(id) },
  })
  const permissionsQuery = useList<Permission>({
    resource: 'permissions',
    pagination: { mode: 'off' },
    sorters: [
      { field: 'resource', order: 'asc' },
      { field: 'action', order: 'asc' },
    ],
    queryOptions: { enabled: open },
  })
  const assignmentsQuery = useList<RolePermission>({
    resource: 'role_permissions',
    pagination: { mode: 'off' },
    filters: id ? [{ field: 'role_id', operator: 'eq', value: id }] : [],
    queryOptions: { enabled: open && action === 'edit' && Boolean(id) },
  })
  const form = useForm<Role, HttpError, RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: emptyRole,
    refineCoreProps: {
      resource: 'roles',
      action,
      id,
      redirect: false,
      queryOptions: { enabled: false },
    },
  })
  const role = roleQuery.query.data?.data
  const permissions = permissionsQuery.result.data
  const groupedPermissions = useMemo(
    () =>
      permissions.reduce<Map<string, Permission[]>>((groups, permission) => {
        const group = groups.get(permission.resource) ?? []
        group.push(permission)
        groups.set(permission.resource, group)
        return groups
      }, new Map()),
    [permissions]
  )
  const saving = form.refineCore.mutation.isPending
  const isSuperAdmin = role?.key === 'super_admin'
  const { reset } = form

  useEffect(() => {
    if (!open) return
    if (action === 'create') {
      reset(emptyRole)
      return
    }
    if (!role || assignmentsQuery.query.isLoading) return
    const assignedIds = new Set(
      assignmentsQuery.result.data.map((item) => item.permission_id)
    )
    reset({
      key: role.key,
      name: role.name,
      description: role.description ?? '',
      permissionKeys: isSuperAdmin
        ? permissions.map((permission) => permission.key)
        : permissions
            .filter((permission) => assignedIds.has(permission.id))
            .map((permission) => permission.key),
    })
  }, [
    action,
    assignmentsQuery.query.isLoading,
    assignmentsQuery.result.data,
    isSuperAdmin,
    open,
    permissions,
    reset,
    role,
  ])

  async function onSubmit(values: RoleFormValues) {
    try {
      const response = await form.refineCore.onFinish({
        key: values.key,
        name: values.name,
        description: values.description || null,
      } as unknown as RoleFormValues)
      const createdId = (response as { data?: { id?: string } } | undefined)
        ?.data?.id
      const roleId = action === 'create' ? createdId : id
      if (!roleId) throw new Error('missing role id')
      const { error } = await supabaseClient.rpc('set_role_permissions', {
        target_role_id: roleId,
        selected_permission_keys: values.permissionKeys,
      })
      if (error) throw error
      clearPermissionCache()
      await queryClient.invalidateQueries()
      toast.success(action === 'create' ? '角色已创建' : '角色已更新')
      onClose()
    } catch {
      toast.error('角色保存失败，请检查编码是否重复后重试。')
    }
  }

  const loading =
    action === 'edit' &&
    (roleQuery.query.isLoading || assignmentsQuery.query.isLoading)

  return (
    <AdminDrawerForm
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
      title={action === 'create' ? '新增角色' : '编辑角色'}
      description='为角色勾选允许执行的操作。超级管理员始终拥有全部权限。'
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
      {loading ? (
        <div className='text-muted-foreground py-10 text-center'>正在加载…</div>
      ) : (
        <Form {...form}>
          <form className='grid gap-5' onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>角色名称 *</FormLabel>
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
                  <FormLabel>角色编码 *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='finance_manager'
                      disabled={role?.is_system}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>角色说明</FormLabel>
                  <FormControl>
                    <Textarea rows={3} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='permissionKeys'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>权限配置</FormLabel>
                  <div className='grid gap-4 rounded-md border p-4'>
                    {[...groupedPermissions.entries()].map(
                      ([resource, items]) => (
                        <div key={resource} className='grid gap-2'>
                          <div className='font-medium'>
                            {resourceLabels[resource] ?? resource}
                          </div>
                          <div className='grid gap-2 sm:grid-cols-2'>
                            {items.map((permission) => {
                              const checked = field.value.includes(
                                permission.key
                              )
                              return (
                                <label
                                  key={permission.id}
                                  className='flex items-center gap-2 text-sm'
                                >
                                  <Checkbox
                                    checked={checked}
                                    disabled={isSuperAdmin}
                                    onCheckedChange={(value) =>
                                      field.onChange(
                                        value
                                          ? [...field.value, permission.key]
                                          : field.value.filter(
                                              (key) => key !== permission.key
                                            )
                                      )
                                    }
                                  />
                                  {permission.name}
                                </label>
                              )
                            })}
                          </div>
                        </div>
                      )
                    )}
                  </div>
                  {isSuperAdmin && (
                    <p className='text-muted-foreground text-sm'>
                      超级管理员自动拥有当前及未来新增的全部权限。
                    </p>
                  )}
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
