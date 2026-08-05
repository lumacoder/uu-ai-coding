import { describe, expect, it } from 'vitest'
import { buildSupplierFilters } from './filters'

describe('buildSupplierFilters', () => {
  it('将关键词映射为名称或编码的 OR 搜索', () => {
    const filters = buildSupplierFilters({
      page: 1,
      pageSize: 20,
      sort: 'created_at',
      order: 'desc',
      q: '华东',
    })
    expect(filters[0]).toMatchObject({ operator: 'or' })
    expect('value' in filters[0] ? filters[0].value : []).toHaveLength(2)
  })

  it('映射城市、状态和创建日期范围', () => {
    const filters = buildSupplierFilters({
      page: 1,
      pageSize: 20,
      sort: 'created_at',
      order: 'desc',
      city: '上海',
      status: 'active',
      createdFrom: '2026-01-01',
      createdTo: '2026-01-31',
    })
    expect(filters).toHaveLength(4)
    expect(filters).toContainEqual({
      field: 'status',
      operator: 'eq',
      value: 'active',
    })
  })
})
