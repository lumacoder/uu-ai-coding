import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createResource } from './create-resource'

const registry = `import type { ResourceDefinition } from './types'\n// RESOURCE_IMPORTS_START\n// RESOURCE_IMPORTS_END\nexport const resourceDefinitions: ResourceDefinition[] = [\n  // RESOURCE_DEFINITIONS_START\n  // RESOURCE_DEFINITIONS_END\n]\n`

describe('createResource', () => {
  let root: string

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), 'uuaicoding-generator-'))
    mkdirSync(path.join(root, 'src', 'app'), { recursive: true })
    mkdirSync(path.join(root, 'src', 'features'), { recursive: true })
    mkdirSync(path.join(root, 'src', 'routes', '_authenticated'), {
      recursive: true,
    })
    writeFileSync(
      path.join(root, 'src', 'app', 'resource-registry.ts'),
      registry
    )
  })

  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('生成文件、连字符路由并注册资源', () => {
    const result = createResource({
      root,
      name: 'customer_orders',
      label: '客户订单',
    })

    expect(result.route).toBe('/customer-orders')
    expect(existsSync(path.join(result.featureDir, 'schema.ts'))).toBe(true)
    expect(existsSync(path.join(result.featureDir, 'columns.tsx'))).toBe(true)
    expect(existsSync(path.join(result.featureDir, 'form.tsx'))).toBe(true)
    expect(existsSync(path.join(result.routeDir, 'index.tsx'))).toBe(true)
    expect(
      readFileSync(
        path.join(root, 'src', 'app', 'resource-registry.ts'),
        'utf8'
      )
    ).toContain('customerOrdersResource')
  })

  it('拒绝非法名称且不产生文件', () => {
    expect(() =>
      createResource({ root, name: 'Customer Orders', label: '客户订单' })
    ).toThrow('plural_snake_case')
    expect(
      readFileSync(
        path.join(root, 'src', 'app', 'resource-registry.ts'),
        'utf8'
      )
    ).toBe(registry)
  })

  it('拒绝重复资源且不覆盖首次生成结果', () => {
    const first = createResource({ root, name: 'customers', label: '客户管理' })
    const schema = readFileSync(
      path.join(first.featureDir, 'schema.ts'),
      'utf8'
    )

    expect(() =>
      createResource({ root, name: 'customers', label: '其他客户' })
    ).toThrow('目标已存在')
    expect(readFileSync(path.join(first.featureDir, 'schema.ts'), 'utf8')).toBe(
      schema
    )
  })

  it('注册标记缺失时整体失败', () => {
    writeFileSync(
      path.join(root, 'src', 'app', 'resource-registry.ts'),
      registry.replace('// RESOURCE_DEFINITIONS_END', '')
    )

    expect(() =>
      createResource({ root, name: 'customers', label: '客户管理' })
    ).toThrow('资源注册表标记缺失')
    expect(existsSync(path.join(root, 'src', 'features', 'customers'))).toBe(
      false
    )
    expect(
      existsSync(
        path.join(root, 'src', 'routes', '_authenticated', 'customers')
      )
    ).toBe(false)
  })
})
