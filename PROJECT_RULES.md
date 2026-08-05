# UUAICoding AI 开发规则

本文件是 Codex、Claude Code 和其他 AI 编程工具的唯一工程规则源。若任务描述与本文件冲突，以用户当前明确要求为先，并在实施前说明冲突。

## 目标

让非技术用户用自然语言交付可运行的管理系统。减少环境准备和手写代码，不以牺牲数据库授权、可验证性或可维护性换取演示速度。

## 不可改变的技术边界

1. 保留 React 19、Vite、TanStack Router、TanStack Query、TanStack Table、Refine v5、shadcn/ui 和 Supabase。
2. 不安装第二套路由、查询缓存、表格或 UI 框架；不新增独立后端。
3. Refine 的 `<Refine>` 不配置 `routerProvider`。TanStack Router 独占跳转、路由保护和 URL 状态。
4. 复用 `src/main.tsx` 唯一 Query Client。
5. Refine 数据和 Form Hook 必须显式传 `resource`；Form 还必须显式传 `action` 和需要时的 `id`。
6. 浏览器环境只允许 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_PUBLISHABLE_KEY`。Secret Key/Service Role Key 不得进入前端、环境示例、日志或生成文件。
7. 不使用 `any`。优先使用生成的 `Database` 类型、Zod 推导和 Refine/TanStack 类型。

## 新资源标准流程

1. 运行 `pnpm create:resource <plural_snake_case> --label "中文名称"`。
2. 在生成目录中定义字段 Schema、Columns、表单、筛选和资源描述，不复制通用表格/抽屉。
3. 路由下划线转连字符；分页、排序、筛选、`panel` 和 `id` 放在 TanStack Router URL Query 中。
4. 列表使用 `AdminPage`、`AdminFilterBar`、`AdminTable`；表单使用 `AdminDrawerForm`；删除使用 `ConfirmDeleteDialog`；状态使用 `StatusBadge` 或资源专用的同模式组件。
5. 列表查询、创建、编辑、查看和删除均走 Refine；服务端分页/排序/筛选由数据提供者完成。
6. 添加 Migration：表约束、索引、`updated_at`、不可变创建人、权限数据、角色映射、最小授权和 RLS。
7. 同一 Migration 必须向 `menus` 登记新页面；菜单路由使用生成的实际路由，列表可见权限绑定 `<resource>.list`。
8. 权限键固定为 `resource.action`，动作只使用 `list/show/create/edit/delete/export`。
9. UI 权限决定可见操作，RLS 决定真实授权；必须测试 UI 允许路径和直接数据请求拒绝路径。
10. 生成数据库类型，并用 `--check` 验证无漂移。

## 交互与错误规则

- 默认服务端分页为 20，默认排序由业务定义且必须稳定。
- 新增、编辑、查看使用右侧抽屉；URL 深链接刷新后必须恢复。
- 脏表单关闭或刷新前必须提示。
- 表格统一提供 Loading、空状态、通用错误重试、列显隐、选择和固定操作列。
- 删除和批量删除必须二次确认；导出遵循当前筛选条件。
- 界面错误使用中文通用提示，不展示 SQL、RLS 策略、数据库表结构或密钥信息。
- 支持键盘操作、可访问名称和移动端布局。

## 数据库安全规则

- 所有业务表和权限表启用 RLS；策略调用固定 `search_path` 的安全函数。
- `SECURITY DEFINER` 函数先撤销 public 执行权，只向必要角色授权。
- 内置角色、权限和菜单不得删除；超级管理员自动拥有未来新增权限，不能依赖人工补勾选。
- 侧边栏只能读取 `current_user_navigation()` 的权限过滤结果，不能通过前端隐藏代替菜单数据的 RLS。
- 新增数据的 `created_by` 必须等于 `auth.uid()`，创建后不可由客户端修改。
- 不提供公开注册。额外用户在 Supabase Dashboard 创建，再用 `pnpm role:assign` 分配角色。
- 不读取、猜测或提交真实云端凭据。需要线上验证时停在配置边界并明确说明。

## 变更纪律

- 只修改任务需要的文件；保留无关工作区改动。
- 不重构邻近代码，不建立单次使用的抽象，不添加未要求的可配置项。
- 修改已发布数据库结构时新增 Migration，不重写历史。
- 先写或更新可复现测试，再确认实现通过。
- 每个变更必须能追溯到产品需求、权限需求或验收场景。

## 完成定义

普通变更至少运行 `pnpm verify`。涉及数据库、认证、权限、资源生成器或关键交互时运行 `pnpm verify:full`。报告中区分：静态验证、真实本地数据库/RLS、浏览器 E2E，以及因缺少用户云端授权而未执行的线上验证。
