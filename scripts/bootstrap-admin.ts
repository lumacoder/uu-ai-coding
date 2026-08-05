import { input, password, select } from '@inquirer/prompts'
import { createClient } from '@supabase/supabase-js'
import process from 'node:process'
import type { Database } from '../src/integrations/supabase/database.types'

function argument(name: string) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : undefined
}

async function main() {
  const url =
    argument('--url') ||
    (await input({ message: 'Supabase Project URL:', required: true }))
  const email =
    argument('--email') ||
    (await input({ message: '管理员邮箱:', required: true }))
  const displayName =
    argument('--name') ||
    (await input({ message: '显示名称:', default: '系统管理员' }))
  const secretKey = await password({
    message: 'Supabase Secret Key（输入不会显示）:',
    mask: '*',
    validate: (value) => Boolean(value) || '请输入 Secret Key',
  })
  const adminPassword = await password({
    message: '管理员密码（输入不会显示）:',
    mask: '*',
    validate: (value) => value.length >= 8 || '密码至少需要 8 个字符',
  })
  const role = await select({
    message: '初始角色:',
    default: 'super_admin',
    choices: [
      { name: '超级管理员', value: 'super_admin' },
      { name: '管理员', value: 'admin' },
    ],
  })

  const client = createClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: created, error: createError } =
    await client.auth.admin.createUser({
      email,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { display_name: displayName },
    })
  if (createError || !created.user) {
    throw new Error('管理员创建失败，请确认项目地址、Secret Key 和邮箱状态。')
  }

  try {
    const { data: roleRow, error: roleError } = await client
      .from('roles')
      .select('id')
      .eq('key', role)
      .single()
    if (roleError || !roleRow) throw roleError

    const { error: deleteError } = await client
      .from('user_roles')
      .delete()
      .eq('user_id', created.user.id)
    if (deleteError) throw deleteError

    const { error: assignError } = await client
      .from('user_roles')
      .insert({ user_id: created.user.id, role_id: roleRow.id })
    if (assignError) throw assignError
  } catch {
    await client.auth.admin.deleteUser(created.user.id)
    throw new Error(
      '角色分配失败，已回滚刚创建的账号。请先执行数据库 Migration。'
    )
  }

  console.log(`管理员已创建: ${email}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : '管理员初始化失败。')
  process.exitCode = 1
})
