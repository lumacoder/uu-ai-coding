import type { CrudFilter } from '@refinedev/core'

export function buildTextSearchFilters(
  query: string | undefined,
  fields: string[]
): CrudFilter[] {
  if (!query) return []
  return [
    {
      operator: 'or',
      value: fields.map((field) => ({
        field,
        operator: 'contains' as const,
        value: query,
      })),
    },
  ]
}
