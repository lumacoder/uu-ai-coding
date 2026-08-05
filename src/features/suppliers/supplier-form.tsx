import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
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
import {
  emptySupplierForm,
  formToSupplier,
  type SupplierFormValues,
  supplierFormSchema,
  supplierToForm,
} from './schema'
import type { Supplier } from './types'

type SupplierFormProps = {
  open: boolean
  action: 'create' | 'edit'
  id?: string
  onClose: () => void
}

export function SupplierForm({ open, action, id, onClose }: SupplierFormProps) {
  const recordQuery = useOne<Supplier>({
    resource: 'suppliers',
    id: id ?? '',
    queryOptions: { enabled: action === 'edit' && Boolean(id) },
  })
  const form = useForm<Supplier, HttpError, SupplierFormValues>({
    resolver: zodResolver(supplierFormSchema),
    defaultValues: emptySupplierForm,
    refineCoreProps: {
      resource: 'suppliers',
      action,
      id,
      redirect: false,
      queryOptions: { enabled: false },
      onMutationSuccess: () => {
        toast.success(action === 'create' ? '供应商已创建' : '供应商已更新')
        form.reset(emptySupplierForm)
        onClose()
      },
    },
  })
  const record = recordQuery.query.data?.data
  const saving = form.refineCore.mutation.isPending
  const { reset } = form

  useEffect(() => {
    if (action === 'edit' && record) reset(supplierToForm(record))
  }, [action, record, reset])

  async function onSubmit(values: SupplierFormValues) {
    await form.refineCore.onFinish(
      formToSupplier(values) as unknown as SupplierFormValues
    )
  }

  return (
    <AdminDrawerForm
      open={open}
      onOpenChange={(nextOpen) => !nextOpen && onClose()}
      title={action === 'create' ? '新增供应商' : '编辑供应商'}
      description='填写业务字段后保存，编码在系统内唯一。'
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
            <div className='grid gap-4 sm:grid-cols-2'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>供应商名称 *</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='code'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>供应商编码 *</FormLabel>
                    <FormControl>
                      <Input placeholder='SUPPLIER_001' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='contact_name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>联系人</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='phone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>手机号</FormLabel>
                    <FormControl>
                      <Input inputMode='tel' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>邮箱</FormLabel>
                    <FormControl>
                      <Input type='email' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='city'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>城市</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='status'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>状态 *</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='pending'>待审核</SelectItem>
                        <SelectItem value='active'>合作中</SelectItem>
                        <SelectItem value='suspended'>已暂停</SelectItem>
                        <SelectItem value='terminated'>已终止</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='contract_expired_at'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>合同到期日</FormLabel>
                    <FormControl>
                      <Input type='date' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name='remark'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>备注</FormLabel>
                  <FormControl>
                    <Textarea rows={5} {...field} />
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
