import { describe, expect, it } from 'vitest'
import { systemManagementSearchSchema } from './search'

describe('systemManagementSearchSchema', () => {
  it('接受数据库中已有的固定 UUID，用于抽屉深链接', () => {
    const search = systemManagementSearchSchema.parse({
      page: 1,
      pageSize: 20,
      panel: 'edit',
      id: '40000000-0000-0000-0000-000000000006',
    })

    expect(search.id).toBe('40000000-0000-0000-0000-000000000006')
  })

  it('忽略非法 id，而不是让路由进入 500 页面', () => {
    const search = systemManagementSearchSchema.parse({
      page: 1,
      pageSize: 20,
      panel: 'edit',
      id: 'invalid-id',
    })

    expect(search).toMatchObject({ id: undefined, panel: undefined })
  })
})
