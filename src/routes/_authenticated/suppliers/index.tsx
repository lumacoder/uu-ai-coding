import { createFileRoute } from '@tanstack/react-router'
import { SuppliersPage } from '@/features/suppliers'
import { supplierSearchSchema } from '@/features/suppliers/search'

export const Route = createFileRoute('/_authenticated/suppliers/')({
  validateSearch: supplierSearchSchema,
  component: SuppliersPage,
})
