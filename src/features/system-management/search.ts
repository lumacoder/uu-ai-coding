import { z } from 'zod'

const databaseIdSchema = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)

export const systemManagementSearchSchema = z
  .object({
    page: z.number().int().positive().catch(1),
    pageSize: z
      .union([z.literal(10), z.literal(20), z.literal(50), z.literal(100)])
      .catch(20),
    q: z.string().optional(),
    panel: z.enum(['create', 'edit']).optional(),
    id: databaseIdSchema.optional().catch(undefined),
  })
  .transform((search) =>
    search.panel === 'edit' && !search.id
      ? { ...search, panel: undefined }
      : search
  )

export type SystemManagementSearch = z.infer<
  typeof systemManagementSearchSchema
>
