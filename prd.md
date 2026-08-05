# UUAICoding v1 产品需求文档

## 1. 产品目标

UUAICoding 帮助非技术人员通过 Codex、Claude Code 等 AI 编程工具快速交付可运行的后台管理系统。用户只需完成一次环境初始化，之后用自然语言描述字段、操作和业务规则；框架提供固定、可审查、可验证的实现模式。

核心指标：最少化环境操作和直接代码参与，最大化真实产品交付。安全、权限和数据完整性必须由数据库保证，不能只停留在前端演示。

## 2. v1 范围

### 包含

- shadcn-admin v2.2.1 应用壳、中文工作台、主题与响应式布局。
- Supabase 邮箱密码登录、找回/重置密码、登录回跳、会话保持和退出。
- 单组织 RBAC：`viewer`、`operator`、`admin`、`super_admin`。
- 默认系统管理：角色、权限、菜单配置，以及数据库级内置项保护。
- 通用 Admin 页面、筛选、表格、抽屉表单、删除确认、状态和反馈组件。
- 供应商完整 CRUD 黄金示例。
- Supabase Migration、Seed、RLS、pgTAP 和生成数据库类型。
- 本地 Docker Supabase、托管 Supabase + Vercel 参考部署。
- 原子资源生成器、AI 开发规则、CI、单元测试和浏览器 E2E。

### 不包含

- 公开注册、用户管理 UI、多租户、Storage、独立后端。
- React Router 或 Refine 路由适配器。
- 在前端管理或保存 Supabase Secret Key/Service Role Key。

## 3. 技术产品约束

- React 19 + Vite；TanStack Router 是唯一前端路由。
- Refine v5 负责数据、Form、缓存、认证接口与权限状态，不配置 `routerProvider`。
- TanStack Query Client 只有一份；TanStack Table 与 shadcn/ui 是唯一表格/UI 基础。
- Docker 只承载本地 Supabase，宿主机运行 Node、pnpm、Vite 和 AI IDE。
- 生产参考路径固定为托管 Supabase + Vercel。

## 4. 认证与权限

不提供公开注册。未登录访问受保护路由跳转 `/sign-in` 并保留原地址；登录成功恢复原地址；已登录访问登录页回到首页。

权限键格式为 `resource.action`：

| 角色          | 权限                          |
| ------------- | ----------------------------- |
| `viewer`      | `list`、`show`                |
| `operator`    | viewer + `create`、`edit`     |
| `admin`       | operator + `delete`、`export` |
| `super_admin` | 全部权限                      |

前端从受限的 `current_user_permissions()` RPC 获取权限键。所有业务与权限表启用 RLS；安全定义函数固定空 `search_path` 并只开放必要执行权。

`admin` 与 `super_admin` 默认具备系统管理权限；`operator` 与 `viewer` 不显示系统管理菜单，直接访问也跳转 403。超级管理员不依赖角色权限关联表，自动拥有当前和未来新增的全部权限。

本地 Seed 提供四个开发账号和不少于 10 条中文供应商。托管项目通过终端 `pnpm bootstrap:admin` 创建首个管理员；敏感输入不写文件、不打印、不进入前端包。

## 5. 数据模型

- `profiles`：用户显示档案。
- `roles`、`permissions`、`user_roles`、`role_permissions`：RBAC。
- `menus`：菜单层级、路由、图标、排序、启停和可见权限。
- `suppliers`：供应商业务数据。

供应商字段：名称、唯一编码、联系人、手机号、邮箱、城市、状态、合同到期日、备注、创建人、创建/更新时间。状态限定为 `pending | active | suspended | terminated`。新增必须满足 `created_by = auth.uid()`，创建人创建后不可修改。

供应商 RLS 分别检查 `suppliers.list/create/edit/delete`；`show` 用于 UI 查看能力，读取仍由 list/show 许可矩阵和查询策略约束。

## 6. 系统管理

“系统管理”父菜单下默认提供：

- 角色管理：新增自定义角色、编辑名称/说明、勾选权限、删除未分配用户的自定义角色。
- 权限管理：新增 `resource.action` 权限，编辑显示名称/说明，删除未被角色或菜单引用的自定义权限。
- 菜单管理：新增顶级页面或分组、配置子菜单、目标路由、图标、排序、启停和可见权限。

四个内置角色、所有框架内置权限和六个默认菜单不可删除。系统角色编码、系统权限键、系统菜单路由和权限绑定不可修改。导航通过 `current_user_navigation()` RPC 返回当前用户有权看到的启用菜单；菜单配置不能绕过页面路由保护或业务 RLS。

## 7. 供应商模块

默认按 `created_at desc` 排序。`/suppliers` URL Query 支持：

- `page`、`pageSize`（默认 20）、`sort`、`order`
- `q`（同时搜索名称和编码）
- `city`、`status`、`createdFrom`、`createdTo`
- `panel=create|edit|show` 与对应 `id`

新增、编辑、查看均使用右侧抽屉，刷新后恢复深链接。表单使用 Zod、React Hook Form 和 Refine mutation。列表提供服务端分页/排序/筛选、列显隐、选择、Loading、空状态、错误重试和固定操作列。

支持单条删除、批量删除和按当前筛选导出 CSV。按钮按权限显示，所有写操作仍必须通过 RLS。删除二次确认；脏表单关闭或刷新前提示；UI 不泄露 SQL、策略或数据库内部错误。

## 8. 开发者与 AI 接口

`pnpm run setup` 检查 Node 22+ 和 Docker，启动本地 Supabase，重放 Migration/Seed，生成类型，读取本地状态并写入公开环境变量，最后显示 Studio、开发账号和启动命令。使用 `run` 是为了避开 pnpm 10 自带的同名全局命令。

`pnpm create:resource <plural_snake_case> --label "中文名称"` 生成列表、表单、Schema、Columns、资源描述和 TanStack 文件路由，并通过受控标记注册。非法、重复、目录冲突和标记异常整体失败，不覆盖、不留半成品。

`PROJECT_RULES.md` 是唯一 AI 工程规则源；`AGENTS.md` 与 `CLAUDE.md` 只负责引导工具读取规则。

## 9. 部署

Vercel 构建 `dist` 并使用 SPA fallback。前端只配置 `VITE_SUPABASE_URL` 和 `VITE_SUPABASE_PUBLISHABLE_KEY`。

托管流程：Supabase CLI 登录 → link → `db push` → linked 类型生成与漂移检查 → 配置 Auth Site URL/Redirect URLs → `bootstrap:admin` → 部署 Vercel。

## 10. 验收

`pnpm verify` 必须通过类型检查、Lint、非 Docker 测试和生产构建。`pnpm verify:full` 还必须从空库重放、通过 pgTAP RLS、确认类型无漂移并通过浏览器 E2E。

验收覆盖：认证生命周期；四角色按钮与 RLS 拒绝；角色权限配置、系统管理拒绝路径、动态菜单即时生效和内置项保护；供应商搜索/筛选/排序/分页/CRUD/批量删除/CSV/抽屉深链接；Loading/空状态/错误重试/表单校验/未保存提示/移动端；生成器正常、非法、重复和标记失败；用 README 的客户管理 Prompt 在临时副本交付新模块，且不新增后端、UI 框架、重复表格或 `any`。

没有用户云端账号授权时，本地全链路和部署配置为 v1 交付边界；线上冒烟由用户配置凭据后执行。
