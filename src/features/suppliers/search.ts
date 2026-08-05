import { z } from 'zod'

const databaseIdSchema = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)

export const supplierSearchSchema = z.object({
  page: z.number().int().positive().catch(1),
  pageSize: z
    .union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])
    .catch(20),
  sort: z
    .enum(['name', 'code', 'city', 'status', 'created_at'])
    .catch('created_at'),
  order: z.enum(['asc', 'desc']).catch('desc'),
  q: z.string().optional(),
  city: z.string().optional(),
  status: z.enum(['pending', 'active', 'suspended', 'terminated']).optional(),
  createdFrom: z.string().optional(),
  createdTo: z.string().optional(),
  panel: z.enum(['create', 'edit', 'show']).optional(),
  id: databaseIdSchema.optional().catch(undefined),
})

export type SupplierSearch = z.infer<typeof supplierSearchSchema>
