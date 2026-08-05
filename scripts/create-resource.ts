import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'

const IMPORT_START = '// RESOURCE_IMPORTS_START'
const IMPORT_END = '// RESOURCE_IMPORTS_END'
const DEFINITIONS_START = '// RESOURCE_DEFINITIONS_START'
const DEFINITIONS_END = '// RESOURCE_DEFINITIONS_END'

export type CreateResourceOptions = {
  root: string
  name: string
  label: string
}

function count(source: string, marker: string) {
  return source.split(marker).length - 1
}

function snakeToKebab(value: string) {
  return value.replace(/_/g, '-')
}

function snakeToPascal(value: string) {
  return value
    .split('_')
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join('')
}

function ensureMarkers(registry: string) {
  for (const marker of [
    IMPORT_START,
    IMPORT_END,
    DEFINITIONS_START,
    DEFINITIONS_END,
  ]) {
    if (count(registry, marker) !== 1) {
      throw new Error(`资源注册表标记缺失或重复: ${marker}`)
    }
  }
}

function templates(name: string, label: string) {
  const route = snakeToKebab(name)
  const pascal = snakeToPascal(name)
  const variable = `${pascal[0].toLowerCase()}${pascal.slice(1)}`
  const sourceLabel = label.replace(/\\/g, '\\\\').replace(/'/g, "\\'")

  return {
    route,
    variable,
    files: {
      'schema.ts': `import { z } from 'zod'\n\nexport const ${variable}Schema = z.object({\n  name: z.string().trim().min(1, '请输入名称'),\n})\n\nexport type ${pascal}FormValues = z.infer<typeof ${variable}Schema>\n`,
      'columns.tsx': `import type { BaseRecord } from '@refinedev/core'\nimport type { ColumnDef } from '@tanstack/react-table'\n\nexport type ${pascal}Record = BaseRecord & {\n  id: string\n  name?: string\n  created_at?: string\n}\n\nexport const ${variable}Columns: ColumnDef<${pascal}Record>[] = [\n  { accessorKey: 'name', header: '名称', meta: { label: '名称' } },\n  {\n    accessorKey: 'created_at',\n    header: '创建时间',\n    meta: { label: '创建时间' },\n    cell: ({ row }) =>\n      row.original.created_at\n        ? new Date(row.original.created_at).toLocaleString('zh-CN')\n        : '—',\n  },\n]\n`,
      'form.tsx': `import { zodResolver } from '@hookform/resolvers/zod'\nimport type { BaseRecord, HttpError } from '@refinedev/core'\nimport { useForm } from '@refinedev/react-hook-form'\nimport { Button } from '@/components/ui/button'\nimport { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'\nimport { Input } from '@/components/ui/input'\nimport { AdminDrawerForm } from '@/components/admin'\nimport { ${variable}Schema } from './schema'\nimport type { ${pascal}FormValues } from './schema'\n\nexport function ${pascal}Form({ open, onClose }: { open: boolean; onClose: () => void }) {\n  const form = useForm<BaseRecord, HttpError, ${pascal}FormValues>({\n    resolver: zodResolver(${variable}Schema),\n    defaultValues: { name: '' },\n    refineCoreProps: {\n      resource: '${name}',\n      action: 'create',\n      redirect: false,\n      onMutationSuccess: onClose,\n    },\n  })\n\n  return (\n    <AdminDrawerForm\n      open={open}\n      onOpenChange={(nextOpen) => !nextOpen && onClose()}\n      title='新增${sourceLabel}'\n      dirty={form.formState.isDirty}\n      saving={form.refineCore.mutation.isPending}\n      footer={<Button onClick={form.handleSubmit(form.refineCore.onFinish)}>保存</Button>}\n    >\n      <Form {...form}>\n        <form onSubmit={form.handleSubmit(form.refineCore.onFinish)}>\n          <FormField\n            control={form.control}\n            name='name'\n            render={({ field }) => (\n              <FormItem>\n                <FormLabel>名称</FormLabel>\n                <FormControl><Input {...field} /></FormControl>\n                <FormMessage />\n              </FormItem>\n            )}\n          />\n        </form>\n      </Form>\n    </AdminDrawerForm>\n  )\n}\n`,
      'index.tsx': `import { useState } from 'react'\nimport { useList } from '@refinedev/core'\nimport { getCoreRowModel, useReactTable } from '@tanstack/react-table'\nimport { Plus } from 'lucide-react'\nimport { Button } from '@/components/ui/button'\nimport { AdminPage, AdminTable } from '@/components/admin'\nimport { ${variable}Columns } from './columns'\nimport type { ${pascal}Record } from './columns'\nimport { ${pascal}Form } from './form'\n\nexport function ${pascal}Page() {\n  const [page, setPage] = useState(1)\n  const [pageSize, setPageSize] = useState(20)\n  const [open, setOpen] = useState(false)\n  const { result, query } = useList<${pascal}Record>({\n    resource: '${name}',\n    pagination: { currentPage: page, pageSize },\n    sorters: [{ field: 'created_at', order: 'desc' }],\n  })\n  const table = useReactTable({\n    data: result.data,\n    columns: ${variable}Columns,\n    getCoreRowModel: getCoreRowModel(),\n  })\n\n  return (\n    <AdminPage title='${sourceLabel}' actions={<Button onClick={() => setOpen(true)}><Plus />新增</Button>}>\n      <AdminTable\n        table={table}\n        loading={query.isLoading}\n        error={query.isError}\n        onRetry={() => void query.refetch()}\n        total={result.total ?? 0}\n        page={page}\n        pageSize={pageSize}\n        onPageChange={setPage}\n        onPageSizeChange={(value) => { setPage(1); setPageSize(value) }}\n      />\n      <${pascal}Form open={open} onClose={() => setOpen(false)} />\n    </AdminPage>\n  )\n}\n`,
    },
    resource: `import { Package } from 'lucide-react'\nimport type { ResourceDefinition } from '../resource-registry'\n\nexport const ${variable}Resource: ResourceDefinition = {\n  name: '${name}',\n  label: '${sourceLabel}',\n  path: '/${route}',\n  icon: Package,\n  permissions: {\n    list: '${name}.list',\n    show: '${name}.show',\n    create: '${name}.create',\n    edit: '${name}.edit',\n    delete: '${name}.delete',\n    export: '${name}.export',\n  },\n}\n`,
    routeFile: `import { createFileRoute } from '@tanstack/react-router'\nimport { ${pascal}Page } from '@/features/${route}'\n\nexport const Route = createFileRoute('/_authenticated/${route}/')({\n  component: ${pascal}Page,\n})\n`,
  }
}

export function createResource({ root, name, label }: CreateResourceOptions) {
  if (!/^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/.test(name)) {
    throw new Error(
      '资源名必须是 plural_snake_case，例如 customers 或 customer_orders。'
    )
  }
  if (!label.trim()) throw new Error('中文名称不能为空。')

  const generated = templates(name, label.trim())
  const registryPath = path.join(root, 'src', 'app', 'resource-registry.ts')
  if (!existsSync(registryPath)) throw new Error('找不到资源注册表。')
  const originalRegistry = readFileSync(registryPath, 'utf8')
  ensureMarkers(originalRegistry)

  const featureDir = path.join(root, 'src', 'features', generated.route)
  const routeDir = path.join(
    root,
    'src',
    'routes',
    '_authenticated',
    generated.route
  )
  const resourceFile = path.join(root, 'src', 'app', 'resources', `${name}.ts`)
  for (const target of [featureDir, routeDir, resourceFile]) {
    if (existsSync(target))
      throw new Error(`目标已存在，未写入任何文件: ${target}`)
  }
  if (
    originalRegistry.includes(`${generated.variable}Resource`) ||
    originalRegistry.includes(`name: '${name}'`)
  ) {
    throw new Error(`资源 ${name} 已注册。`)
  }

  const importLine = `import { ${generated.variable}Resource } from './resources/${name}'`
  const newRegistry = originalRegistry
    .replace(IMPORT_END, `${importLine}\n${IMPORT_END}`)
    .replace(
      DEFINITIONS_END,
      `  ${generated.variable}Resource,\n  ${DEFINITIONS_END}`
    )
  const createdPaths: string[] = []

  try {
    mkdirSync(featureDir)
    createdPaths.push(featureDir)
    for (const [file, content] of Object.entries(generated.files)) {
      writeFileSync(path.join(featureDir, file), content, {
        encoding: 'utf8',
        flag: 'wx',
      })
    }

    mkdirSync(routeDir)
    createdPaths.push(routeDir)
    writeFileSync(path.join(routeDir, 'index.tsx'), generated.routeFile, {
      encoding: 'utf8',
      flag: 'wx',
    })

    const resourcesDir = path.dirname(resourceFile)
    if (!existsSync(resourcesDir)) {
      mkdirSync(resourcesDir)
      createdPaths.push(resourcesDir)
    }
    writeFileSync(resourceFile, generated.resource, {
      encoding: 'utf8',
      flag: 'wx',
    })
    createdPaths.push(resourceFile)
    writeFileSync(registryPath, newRegistry, 'utf8')
  } catch (error) {
    writeFileSync(registryPath, originalRegistry, 'utf8')
    for (const target of createdPaths.reverse()) {
      if (!existsSync(target)) continue
      if (target.endsWith('.ts')) rmSync(target)
      else rmSync(target, { recursive: true, force: true })
    }
    throw error
  }

  return {
    featureDir,
    routeDir,
    resourceFile,
    route: `/${generated.route}`,
  }
}

function readCli() {
  const name = process.argv[2]
  const labelIndex = process.argv.indexOf('--label')
  const label = labelIndex >= 0 ? process.argv[labelIndex + 1] : undefined
  if (!name || !label) {
    throw new Error(
      '用法: pnpm create:resource <plural_snake_case> --label "中文名称"'
    )
  }
  return { name, label }
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  try {
    const result = createResource({ root: process.cwd(), ...readCli() })
    console.log(`资源已生成: ${result.route}`)
    console.log(
      '下一步：添加 Migration/RLS，并让 AI 按 PROJECT_RULES.md 完成业务字段。'
    )
  } catch (error) {
    console.error(error instanceof Error ? error.message : '资源生成失败。')
    process.exitCode = 1
  }
}
