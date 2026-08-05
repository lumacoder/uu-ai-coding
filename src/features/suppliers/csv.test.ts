import { describe, expect, it } from 'vitest'
import { suppliersToCsv } from './csv'
import type { Supplier } from './types'

describe('suppliersToCsv', () => {
  it('输出 UTF-8 BOM 并转义逗号和引号', () => {
    const row = {
      id: '1',
      name: '华东, "一部"',
      code: 'HD_001',
      contact_name: null,
      phone: null,
      email: null,
      city: '上海',
      status: 'active',
      contract_expired_at: null,
      remark: null,
      created_by: 'u1',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    } satisfies Supplier

    const csv = suppliersToCsv([row])
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(csv).toContain('"华东, ""一部"""')
  })
})
