import { input, password, select } from '@inquirer/prompts'
import { createClient } from '@supabase/supabase-js'
import process from 'node:process'
import type { Database } from '../src/integrations/supabase/database.types'

async function main() {
  const url = await input({ message: 'Supabase Project URL:', required: true })
  const email = await input({ message: '用户邮箱:', required: true })
  const secretKey = await password({
    message: 'Supabase Secret Key（输入不会显示）:',
    mask: '*',
    validate: (value) => Boolean(value) || '请输入 Secret Key',
  })
  const role = await select({
    message: '分配角色:',
    choices: [
      { name: '超级管理员', value: 'super_admin' },
      { name: '管理员', value: 'admin' },
      { name: '操作员', value: 'operator' },
      { name: '只读用户', value: 'viewer' },
    ],
  })
  const client = createClient<Database>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: users, error: userError } = await client.auth.admin.listUsers()
  const user = users?.users.find((item) => item.email === email)
  if (userError || !user) throw new Error('未找到该邮箱对应的用户。')

  const { data: roleRow, error: roleError } = await client
    .from('roles')
    .select('id')
    .eq('key', role)
    .single()
  if (roleError || !roleRow)
    throw new Error('未找到目标角色，请先执行 Migration。')

  const { error: deleteError } = await client
    .from('user_roles')
    .delete()
    .eq('user_id', user.id)
  if (deleteError) throw new Error('无法清理用户原角色。')
  const { error: assignError } = await client
    .from('user_roles')
    .insert({ user_id: user.id, role_id: roleRow.id })
  if (assignError) throw new Error('角色分配失败。')
  console.log(`已为 ${email} 分配角色 ${role}`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : '角色分配失败。')
  process.exitCode = 1
})
