import { expect, test } from '@playwright/test'

const password = 'LocalOnly123!'

async function login(page: import('@playwright/test').Page, email: string) {
  await page.goto('/sign-in')
  await page.getByLabel('邮箱').fill(email)
  await page.getByLabel('密码').fill(password)
  await page.getByRole('button', { name: '登录' }).click()
  await expect(page.getByRole('heading', { name: '工作台' })).toBeVisible()
  await page.goto('/suppliers')
  await expect(page.getByRole('heading', { name: '供应商管理' })).toBeVisible()
}

async function createSupplier(
  page: import('@playwright/test').Page,
  name: string,
  code: string
) {
  await page.getByRole('button', { name: '新增供应商' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('供应商名称 *').fill(name)
  await dialog.getByLabel('供应商编码 *').fill(code)
  await dialog.getByRole('button', { name: '保存' }).click()
  await expect(dialog).toHaveCount(0)
}

type MailpitMessage = {
  ID: string
  To: { Address: string }[]
}

async function latestRecoveryLink(
  request: import('@playwright/test').APIRequestContext,
  email: string
) {
  await expect
    .poll(async () => {
      const response = await request.get(
        'http://127.0.0.1:55324/api/v1/messages'
      )
      const body = (await response.json()) as { messages: MailpitMessage[] }
      return body.messages.some((message) =>
        message.To.some((recipient) => recipient.Address === email)
      )
    })
    .toBe(true)

  const listResponse = await request.get(
    'http://127.0.0.1:55324/api/v1/messages'
  )
  const list = (await listResponse.json()) as { messages: MailpitMessage[] }
  const message = list.messages.find((item) =>
    item.To.some((recipient) => recipient.Address === email)
  )
  if (!message) throw new Error('未收到密码重置邮件')
  const detailResponse = await request.get(
    `http://127.0.0.1:55324/api/v1/message/${message.ID}`
  )
  const detail = (await detailResponse.json()) as { HTML: string }
  const link = detail.HTML.match(/href="([^"]+)"/)?.[1]
  if (!link) throw new Error('密码重置邮件中没有链接')
  return link.replace(/&amp;/g, '&')
}

test('未登录保护、会话保持与退出', async ({ page }) => {
  await page.goto('/suppliers')
  await expect(page).toHaveURL(/\/sign-in\?redirect=/)
  await login(page, 'viewer@local.test')
  await page.reload()
  await expect(page.getByRole('heading', { name: '供应商管理' })).toBeVisible()

  await page.getByRole('button', { name: /viewer@local\.test/ }).click()
  await page.getByRole('menuitem', { name: '退出登录' }).click()
  await page.getByRole('button', { name: '退出' }).click()
  await expect(page.getByRole('heading', { name: '登录' })).toBeVisible()
})

for (const role of [
  {
    email: 'viewer@local.test',
    create: false,
    edit: false,
    remove: false,
    export: false,
  },
  {
    email: 'operator@local.test',
    create: true,
    edit: true,
    remove: false,
    export: false,
  },
  {
    email: 'admin@local.test',
    create: true,
    edit: true,
    remove: true,
    export: true,
  },
  {
    email: 'super_admin@local.test',
    create: true,
    edit: true,
    remove: true,
    export: true,
  },
]) {
  test(`${role.email} 显示正确操作权限`, async ({ page }) => {
    await login(page, role.email)
    const createButton = page.getByRole('button', { name: '新增供应商' })
    const exportButton = page.getByRole('button', { name: '导出 CSV' })
    const editButton = page.getByRole('button', { name: /^编辑 / }).first()
    const deleteButton = page.getByRole('button', { name: /^删除 / }).first()

    if (role.create) await expect(createButton).toBeVisible()
    else await expect(createButton).toHaveCount(0)
    if (role.export) await expect(exportButton).toBeVisible()
    else await expect(exportButton).toHaveCount(0)
    if (role.edit) await expect(editButton).toBeVisible()
    else await expect(editButton).toHaveCount(0)
    if (role.remove) await expect(deleteButton).toBeVisible()
    else await expect(deleteButton).toHaveCount(0)
  })
}

test('管理员完成供应商 CRUD、筛选、抽屉深链接与导出', async ({ page }) => {
  await login(page, 'admin@local.test')
  const code = `E2E_${Date.now()}`

  await page.getByRole('button', { name: '新增供应商' }).click()
  await expect(page).toHaveURL(/panel=create/)
  const createDialog = page.getByRole('dialog')
  await createDialog.getByLabel('供应商名称 *').fill('端到端测试供应商')
  await createDialog.getByLabel('供应商编码 *').fill(code)
  await createDialog.getByRole('textbox', { name: '城市' }).fill('杭州')
  await createDialog.getByRole('button', { name: '保存' }).click()
  await expect(page.getByText('供应商已创建')).toBeVisible()

  await page.getByLabel('名称或编码').fill(code)
  await expect(page.getByText(code, { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '编辑 端到端测试供应商' }).click()
  await expect(page).toHaveURL(/panel=edit.*id=/)
  await page.reload()
  await expect(page.getByText('编辑供应商')).toBeVisible()
  await page.getByLabel('状态 *').click()
  await page.getByRole('option', { name: '合作中' }).click()
  await page.getByRole('button', { name: '保存' }).click()
  await expect(page.getByRole('cell', { name: '合作中' })).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '导出 CSV' }).click()
  await download

  await page.getByRole('button', { name: '删除 端到端测试供应商' }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(page.getByText(code, { exact: true })).toHaveCount(0)
})

test('供应商页面适配移动端宽度', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await login(page, 'viewer@local.test')
  await expect(page.getByRole('heading', { name: '供应商管理' })).toBeVisible()
  await expect(page.getByText('共 12 条')).toBeVisible()
})

test('普通用户不能进入系统管理', async ({ page }) => {
  await login(page, 'viewer@local.test')
  await expect(page.getByRole('button', { name: '系统管理' })).toHaveCount(0)
  await page.goto('/system/roles')
  await expect(page.getByText('Access Forbidden')).toBeVisible()
})

test('系统管理深链接准确并保留内置权限键', async ({ page }) => {
  await login(page, 'super_admin@local.test')

  await page.goto(
    '/system/menus?page=1&pageSize=20&panel=edit&id=40000000-0000-0000-0000-000000000006'
  )
  const menuDialog = page.getByRole('dialog', { name: '编辑菜单' })
  await expect(menuDialog).toBeVisible()
  await expect(menuDialog.getByLabel('菜单名称 *')).toHaveValue('菜单管理')
  await menuDialog.getByRole('button', { name: '取消' }).click()

  await page.goto('/system/permissions')
  await page.getByLabel('名称、权限键或资源').fill('menus.delete')
  await expect(page.getByText('menus.delete', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: '编辑 删除' }).click()
  const permissionDialog = page.getByRole('dialog')
  await expect(
    permissionDialog.getByText('编辑权限', { exact: true })
  ).toBeVisible()
  await expect(permissionDialog.getByLabel('资源编码 *')).toHaveValue('menus')
  await expect(permissionDialog.getByLabel('操作 *')).toHaveValue('删除')
  await expect(permissionDialog.getByText('menus.delete')).toBeVisible()
  await permissionDialog.getByRole('button', { name: '保存' }).click()
  await expect(permissionDialog).toHaveCount(0)
})

test('超级管理员完成权限、角色和菜单配置', async ({ page }) => {
  await login(page, 'super_admin@local.test')
  const suffix = Date.now()
  const resource = `e2e_reports_${suffix}`
  const permissionName = `端到端报表权限${suffix}`
  const roleName = `端到端角色${suffix}`
  const roleKey = `e2e_role_${suffix}`
  const menuName = `端到端菜单${suffix}`
  const menuKey = `e2e_menu_${suffix}`

  await page.goto('/system/permissions')
  await expect(page.getByRole('heading', { name: '权限管理' })).toBeVisible()
  await page.getByRole('button', { name: '新增权限' }).click()
  const permissionDialog = page.getByRole('dialog')
  await permissionDialog.getByLabel('权限名称 *').fill(permissionName)
  await permissionDialog.getByLabel('资源编码 *').fill(resource)
  await permissionDialog.getByRole('button', { name: '保存' }).click()
  await expect(page.getByText(permissionName)).toBeVisible()

  await page.goto('/system/roles')
  await expect(page.getByRole('heading', { name: '角色管理' })).toBeVisible()
  await page.getByRole('button', { name: '新增角色' }).click()
  const roleDialog = page.getByRole('dialog')
  await roleDialog.getByLabel('角色名称 *').fill(roleName)
  await roleDialog.getByLabel('角色编码 *').fill(roleKey)
  await roleDialog.getByRole('checkbox', { name: permissionName }).click()
  await roleDialog.getByRole('button', { name: '保存' }).click()
  await expect(page.getByText(roleName)).toBeVisible()

  await page.goto('/system/menus')
  await expect(page.getByRole('heading', { name: '菜单管理' })).toBeVisible()
  await page.getByRole('button', { name: '新增菜单' }).click()
  const menuDialog = page.getByRole('dialog')
  await menuDialog.getByLabel('菜单名称 *').fill(menuName)
  await menuDialog.getByLabel('菜单编码 *').fill(menuKey)
  await menuDialog.getByLabel('目标路由').fill(`/suppliers?source=${menuKey}`)
  await menuDialog.getByLabel('可见权限').click()
  await page
    .getByRole('option', { name: `${resource}.list · ${permissionName}` })
    .click()
  await menuDialog.getByRole('button', { name: '保存' }).click()
  await expect(page.getByRole('link', { name: menuName })).toBeVisible()

  await page.getByRole('button', { name: `删除 ${menuName}` }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(page.getByRole('link', { name: menuName })).toHaveCount(0)

  await page.goto('/system/roles')
  await page.getByRole('button', { name: `删除 ${roleName}` }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(page.getByText(roleName)).toHaveCount(0)

  await page.goto('/system/permissions')
  await page.getByRole('button', { name: `删除 ${permissionName}` }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(page.getByText(permissionName)).toHaveCount(0)
})

test('供应商筛选、排序和分页同步到 URL', async ({ page }) => {
  await login(page, 'viewer@local.test')

  await page.getByRole('combobox').last().click()
  await page.getByRole('option', { name: '10 条' }).click()
  await expect(page.getByText('第 1 / 2 页')).toBeVisible()
  await page.getByRole('button', { name: '下一页' }).click()
  await expect(page).toHaveURL(/page=2/)

  await page.getByRole('button', { name: '城市' }).click()
  await expect(page).toHaveURL(/sort=city/)
  await page.getByLabel('城市').fill('北京')
  await expect(page).toHaveURL(/page=1/)
  await expect(page.getByText('北京启航科技有限公司')).toBeVisible()

  await page.getByRole('combobox', { name: '状态' }).click()
  await page.getByRole('option', { name: '合作中' }).click()
  await expect(page.getByText('北京启航科技有限公司')).toBeVisible()
  await page.getByLabel('名称或编码').fill('不存在的供应商')
  await expect(page.getByText('暂无数据')).toBeVisible()
})

test('管理员批量删除并确认未保存退出', async ({ page }) => {
  await login(page, 'admin@local.test')
  const suffix = Date.now()
  const prefix = `BATCH_${suffix}`
  await createSupplier(page, `批量测试甲${suffix}`, `${prefix}_A`)
  await createSupplier(page, `批量测试乙${suffix}`, `${prefix}_B`)

  await page.getByLabel('名称或编码').fill(prefix)
  await expect(page.getByText(`批量测试甲${suffix}`)).toBeVisible()
  await page
    .getByRole('checkbox', { name: /^选择 批量测试/ })
    .first()
    .click()
  await page
    .getByRole('checkbox', { name: /^选择 批量测试/ })
    .last()
    .click()
  await page.getByRole('button', { name: '批量删除 (2)' }).click()
  await page.getByRole('button', { name: '确认删除' }).click()
  await expect(page.getByText('暂无数据')).toBeVisible()

  await page.getByRole('button', { name: '新增供应商' }).click()
  await page.getByRole('dialog').getByLabel('供应商名称 *').fill('未保存内容')
  await page.getByRole('dialog').getByRole('button', { name: '取消' }).click()
  const discardDialog = page.getByRole('alertdialog')
  await expect(
    discardDialog.getByText('放弃未保存的修改？', { exact: true })
  ).toBeVisible()
  await discardDialog.getByRole('button', { name: '继续编辑' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: '取消' }).click()
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: '放弃修改' })
    .click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('找回并重置密码后可以重新登录', async ({ page, request }) => {
  const email = 'viewer@local.test'
  const temporaryPassword = 'Temporary123!'

  await page.goto('/forgot-password')
  await page.getByLabel('邮箱').fill(email)
  await page.getByRole('button', { name: '发送重置邮件' }).click()
  await expect(page.getByText('重置邮件已发送，请检查邮箱。')).toBeVisible()
  await page.goto(await latestRecoveryLink(request, email))
  await expect(page.getByRole('heading', { name: '重置密码' })).toBeVisible()
  await page.getByLabel('新密码', { exact: true }).fill(temporaryPassword)
  await page.getByLabel('确认新密码').fill(temporaryPassword)
  await page.getByRole('button', { name: '更新密码' }).click()
  await expect(page.getByRole('heading', { name: '登录' })).toBeVisible()

  await page.getByLabel('邮箱').fill(email)
  await page.getByLabel('密码').fill(temporaryPassword)
  await page.getByRole('button', { name: '登录' }).click()
  await expect(page.getByRole('heading', { name: '工作台' })).toBeVisible()

  await page.goto('/forgot-password')
  await page.getByLabel('邮箱').fill(email)
  await page.getByRole('button', { name: '发送重置邮件' }).click()
  await page.goto(await latestRecoveryLink(request, email))
  await page.getByLabel('新密码', { exact: true }).fill(password)
  await page.getByLabel('确认新密码').fill(password)
  await page.getByRole('button', { name: '更新密码' }).click()
  await expect(page.getByRole('heading', { name: '登录' })).toBeVisible()
})
