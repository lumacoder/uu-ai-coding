import { z } from 'zod'
import { type Supplier, type SupplierInsert, supplierStatuses } from './types'

export const supplierFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, '请输入供应商名称')
    .max(120, '名称不能超过 120 个字符'),
  code: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9_-]{2,40}$/,
      '编码需为 2-40 位字母、数字、下划线或连字符'
    ),
  contact_name: z.string().trim().max(80, '联系人不能超过 80 个字符'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => !value || /^1[3-9][0-9]{9}$/.test(value),
      '请输入有效手机号'
    ),
  email: z
    .string()
    .trim()
    .refine(
      (value) => !value || z.email().safeParse(value).success,
      '请输入有效邮箱'
    ),
  city: z.string().trim().max(80, '城市不能超过 80 个字符'),
  status: z.enum(supplierStatuses),
  contract_expired_at: z.string(),
  remark: z.string().trim().max(1000, '备注不能超过 1000 个字符'),
})

export type SupplierFormValues = z.infer<typeof supplierFormSchema>

export const emptySupplierForm: SupplierFormValues = {
  name: '',
  code: '',
  contact_name: '',
  phone: '',
  email: '',
  city: '',
  status: 'pending',
  contract_expired_at: '',
  remark: '',
}

export function supplierToForm(supplier: Supplier): SupplierFormValues {
  return {
    name: supplier.name,
    code: supplier.code,
    contact_name: supplier.contact_name ?? '',
    phone: supplier.phone ?? '',
    email: supplier.email ?? '',
    city: supplier.city ?? '',
    status: supplier.status as SupplierFormValues['status'],
    contract_expired_at: supplier.contract_expired_at?.slice(0, 10) ?? '',
    remark: supplier.remark ?? '',
  }
}

export function formToSupplier(values: SupplierFormValues): SupplierInsert {
  const nullable = (value: string) => value || null
  return {
    name: values.name,
    code: values.code,
    contact_name: nullable(values.contact_name),
    phone: nullable(values.phone),
    email: nullable(values.email),
    city: nullable(values.city),
    status: values.status,
    contract_expired_at: values.contract_expired_at
      ? new Date(`${values.contract_expired_at}T23:59:59`).toISOString()
      : null,
    remark: nullable(values.remark),
  }
}
