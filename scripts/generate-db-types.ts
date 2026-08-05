import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const args = new Set(process.argv.slice(2))
const mode = args.has('--linked') ? '--linked' : '--local'
const checkOnly = args.has('--check')
const outputPath = resolve(
  process.cwd(),
  'src/integrations/supabase/database.types.ts'
)

const result = spawnSync(
  process.execPath,
  [
    resolve(process.cwd(), 'node_modules/supabase/dist/supabase.js'),
    'gen',
    'types',
    'typescript',
    mode,
    '--schema',
    'public',
  ],
  {
    cwd: process.cwd(),
    encoding: 'utf8',
    shell: false,
  }
)

if (result.status !== 0) {
  process.stderr.write(
    result.stderr || result.error?.message || '数据库类型生成失败。\n'
  )
  process.exit(result.status ?? 1)
}

const generated = result.stdout.replace(/^\uFEFF/, '')

if (checkOnly) {
  let current = ''
  try {
    current = readFileSync(outputPath, 'utf8').replace(/^\uFEFF/, '')
  } catch {
    process.stderr.write('数据库类型文件不存在，请先运行 pnpm db:types。\n')
    process.exit(1)
  }

  if (current !== generated) {
    process.stderr.write(
      '数据库类型与当前 schema 不一致，请运行 pnpm db:types。\n'
    )
    process.exit(1)
  }

  process.stdout.write('数据库类型与当前 schema 一致。\n')
  process.exit(0)
}

mkdirSync(dirname(outputPath), { recursive: true })
writeFileSync(outputPath, generated, 'utf8')
process.stdout.write(`已生成 ${outputPath}\n`)
