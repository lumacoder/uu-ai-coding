import type { CrudFilter } from '@refinedev/core'
import type { SupplierSearch } from './search'

export function buildSupplierFilters(search: SupplierSearch): CrudFilter[] {
  const filters: CrudFilter[] = []

  if (search.q) {
    filters.push({
      operator: 'or',
      value: [
        { field: 'name', operator: 'contains', value: search.q },
        { field: 'code', operator: 'contains', value: search.q },
      ],
    })
  }
  if (search.city) {
    filters.push({ field: 'city', operator: 'contains', value: search.city })
  }
  if (search.status) {
    filters.push({ field: 'status', operator: 'eq', value: search.status })
  }
  if (search.createdFrom) {
    filters.push({
      field: 'created_at',
      operator: 'gte',
      value: `${search.createdFrom}T00:00:00`,
    })
  }
  if (search.createdTo) {
    filters.push({
      field: 'created_at',
      operator: 'lte',
      value: `${search.createdTo}T23:59:59`,
    })
  }
  return filters
}
