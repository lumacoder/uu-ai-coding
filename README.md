<!-- BEAUTIFIED -->

<h1 align="center">UUAICoding</h1>

<p align="center">
  <strong>让非技术人员通过自然语言交付可运行、可操作、可部署的即时生产管理系统</strong>
  <br />
  <em>耗资ClaudeCode-15亿Tokens打造 · 固定工程约束 · 数据库级授权 · AI 驱动交付</em>
</p>

<p align="center">
  <a href="#快速开始"><img src="https://img.shields.io/badge/Quick_Start-0F766E?style=for-the-badge" alt="Quick Start" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="License" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node.js_22+-339933?style=flat&logo=nodedotjs&logoColor=white" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite_7-646CFF?style=flat&logo=vite&logoColor=white" alt="Vite 7" />
  <img src="https://img.shields.io/badge/Supabase-3FCF8E?style=flat&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white" alt="Docker" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Codex-000000?style=flat&logo=openai&logoColor=white" alt="Codex" />
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=flat&logo=claude&logoColor=white" alt="Claude Code" />
</p>

<p align="center">简体中文</p>

<p align="center">
  <img src="public/images/readme/ai-delivery-workflow.png" alt="UUAICoding 从自然语言需求、AI 模块编排到后台管理系统、数据库安全与自动化验证的交付流程" width="100%" />
</p>

<p align="center">
  <sub>交付流程：自然语言需求经过 AI 编排与固定工程规则，形成可运行的管理端，并通过数据库授权与自动化验证完成交付闭环。</sub>
</p>

## 为什么使用 UUAICoding

UUAICoding 的目标不是用AI生成代码(太多BUG问题)，而是把系统的路由、数据访问、表格、表单、权限和测试约束为一套固定模式。完成一次本地初始化后，使用者只需描述字段、操作和业务规则，AI 编程工具即可沿真实工程链路交付新模块。

| 能力             | 交付价值                                                                                      |
| ---------------- | --------------------------------------------------------------------------------------------- |
| 自然语言驱动开发 | Codex、Claude Code 等工具先读取统一工程规则，再把业务描述落实为可运行代码。                   |
| 原子资源生成器   | 一条命令生成资源目录、Schema、Columns、表单、列表和 TanStack 文件路由；异常时不会留下半成品。 |
| 固定后台交互模式 | 复用筛选栏、服务端表格、右侧抽屉、删除确认、状态反馈和 URL 深链接，减少重复实现。             |
| 数据库级权限     | 单组织 RBAC 控制界面操作，Supabase Row Level Security（RLS）负责最终授权。                    |
| 可验证的黄金示例 | 供应商模块覆盖搜索、筛选、排序、分页、CRUD、批量删除、CSV 导出和未保存提示。                  |
| 本地到部署的闭环 | Migration、Seed、数据库类型、pgTAP、单元测试、浏览器 E2E 与 CI 使用同一套验证命令。           |

<p align="center">
  <img src="public/images/readme/admin-security-overview.png" alt="UUAICoding 后台工作台、供应商数据表格、抽屉表单、角色权限矩阵、RLS 数据保护与自动化测试能力总览" width="100%" />
</p>

<p align="center">
  <sub>能力总览：统一后台模式承载服务端表格与抽屉表单，四级角色权限控制界面操作，RLS 保护真实数据访问，验证流水线覆盖代码、数据库与浏览器行为。</sub>
</p>

## 快速开始

### 环境要求

- Node.js 22 或更高版本
- pnpm 10.15.1
- Docker Desktop，且 Docker Engine 已启动

### 安装依赖

```bash
pnpm install
```

### 初始化本地环境

```bash
pnpm run setup
```

`pnpm run setup` 会启动本项目的 Supabase 容器，从空库重放 Migration 和 Seed，生成数据库类型，并将浏览器可公开的 Supabase URL 与 Publishable Key 写入 `.env.local`。命令结束时会输出四种本地角色的开发账号、本地专用密码、Supabase Studio 地址和启动提示。

必须使用 `pnpm run setup`，因为 pnpm 10 自带同名的全局 `setup` 命令。

### 启动应用

```bash
pnpm dev
```

打开 `http://127.0.0.1:5173`。本地 Supabase Studio 默认位于 `http://127.0.0.1:55323`，测试邮件可在 `http://127.0.0.1:55324` 查看。

## 使用方法

### 生成资源骨架

资源名使用复数 `snake_case`，中文名称通过 `--label` 传入：

```bash
pnpm create:resource customers --label "客户管理"
```

下划线会转换为连字符路由，例如 `customer_orders` 对应 `/customer-orders`。非法名称、重复资源、现存目录或注册标记异常会在写入前失败；中途异常会回滚本次创建的文件。

### 让 AI 完成业务模块

资源生成器只建立可审查的固定骨架。将真实字段、交互和权限需求交给 AI，由它补齐业务代码、Migration、RLS 和测试。例如：

> 请先完整阅读 `PROJECT_RULES.md`，并读取 `prd.md` 中与当前需求相关的产品范围。在刚生成的“客户管理”资源中实现客户名称、客户编码、联系人、手机号、邮箱、城市、客户等级和状态；支持名称/编码搜索、状态筛选、创建、编辑、查看、删除和 CSV 导出。新增 Supabase Migration、权限数据、RLS 与 pgTAP 测试，并生成数据库类型。复用现有 Admin 组件、TanStack Router URL 状态和 Refine 数据/Form Hook；不要新增后端、路由器、查询缓存、UI 框架或 `any`。完成后运行 `pnpm verify:full`。

### 验证普通变更

```bash
pnpm verify
```

该命令依次运行 TypeScript 类型检查、ESLint、Vitest 和生产构建。

### 验证数据库与关键交互

```bash
pnpm verify:full
```

该命令还会从空库重放 Migration 与 Seed，运行 pgTAP RLS 测试，检查数据库类型漂移，并执行 Playwright 浏览器 E2E。

常用命令：

| 命令                             | 用途                                                  |
| -------------------------------- | ----------------------------------------------------- |
| `pnpm run setup`                 | 初始化本地 Supabase、Seed、数据库类型和公开环境变量。 |
| `pnpm dev`                       | 启动宿主机上的 Vite 开发服务器。                      |
| `pnpm db:start` / `pnpm db:stop` | 启动或停止本项目的 Supabase 容器。                    |
| `pnpm db:reset`                  | 清空本地数据库并重放 Migration 与 Seed。              |
| `pnpm db:test`                   | 运行数据库权限与 RLS 的 pgTAP 测试。                  |
| `pnpm db:types`                  | 从本地数据库生成 TypeScript 类型。                    |
| `pnpm bootstrap:admin`           | 在托管 Supabase 项目中创建首个管理员。                |
| `pnpm role:assign`               | 为 Supabase Dashboard 中已有的用户分配角色。          |

## 架构

业务需求由 AI 编程工具转换为受工程规则约束的前端、数据库和测试变更；浏览器不持有管理密钥，真实数据授权始终落在 Supabase RLS。

```mermaid
%%{init: {'theme': 'base', 'themeVariables': {'fontSize': '14px', 'lineColor': '#64748B'}}}%%
graph LR
    A[业务使用者<br/>自然语言需求] --> B[AI 编程工具<br/>Codex / Claude Code]
    B --> C[工程约束<br/>PROJECT_RULES.md]
    B --> D[资源生成器<br/>create:resource]
    C --> E[管理端 SPA<br/>React + TanStack]
    D --> E
    E --> F[数据与表单层<br/>Refine v5]
    F --> G[Supabase<br/>Auth + PostgreSQL]
    G --> H[最终授权边界<br/>RBAC + RLS]

    classDef user fill:#3B82F6,stroke:#2563EB,color:#fff,stroke-width:2px
    classDef tool fill:#F59E0B,stroke:#D97706,color:#fff,stroke-width:2px
    classDef service fill:#10B981,stroke:#059669,color:#fff,stroke-width:2px
    classDef data fill:#8B5CF6,stroke:#7C3AED,color:#fff,stroke-width:2px
    classDef auth fill:#F97316,stroke:#EA580C,color:#fff,stroke-width:2px

    class A user
    class B,C,D tool
    class E,F service
    class G data
    class H auth
```

架构边界：

- TanStack Router 独占路由、路由保护和 URL 状态；Refine 不配置 `routerProvider`。
- `src/main.tsx` 提供唯一的 TanStack Query Client，并传给 Refine。
- Refine 负责数据、Form、缓存、认证接口和权限状态。
- TanStack Table 与 shadcn/ui 是唯一的表格和 UI 基础。
- Supabase 是 v1 唯一的数据与认证后端，不新增独立服务端。
- UI 权限决定操作是否可见，RLS 决定请求是否真正获准。

## 配置

浏览器环境只允许以下两个公开变量：

| 变量                            | 用途                                    | 本地示例                 |
| ------------------------------- | --------------------------------------- | ------------------------ |
| `VITE_SUPABASE_URL`             | Supabase 项目 API 地址。                | `http://127.0.0.1:55321` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | 浏览器使用的 Supabase Publishable Key。 | `your_publishable_key`   |

本地开发优先运行 `pnpm run setup` 自动生成 `.env.local`。Supabase Secret Key、Service Role Key 和真实用户密码不得写入前端环境、示例文件、日志或生成产物。

## 项目结构

```text
uu-ai-coding/
├── .github/
│   └── workflows/              # 前端、数据库和 E2E 持续集成
├── public/
│   └── images/readme/           # README 工作流与能力总览插画
├── scripts/                    # 环境初始化、资源生成、类型与角色脚本
├── src/
│   ├── app/                    # Refine 配置与资源注册表
│   ├── components/admin/       # 通用后台页面、表格和抽屉组件
│   ├── features/               # 供应商及其他业务模块
│   ├── integrations/supabase/  # Supabase 客户端、认证、权限与数据提供者
│   └── routes/                 # TanStack 文件路由与登录保护
├── supabase/
│   ├── migrations/             # 数据结构、权限、函数和 RLS Migration
│   ├── tests/database/         # pgTAP 数据库权限测试
│   ├── config.toml             # 本地 Supabase 配置
│   └── seed.sql                # 本地角色、账号和中文示例数据
├── tests/e2e/                  # Playwright 浏览器验收测试
├── PROJECT_RULES.md            # AI 工程规则的唯一来源
├── prd.md                      # v1 产品范围与验收标准
├── package.json                # 运行时、依赖与项目命令
└── vercel.json                 # Vercel 构建与 SPA fallback
```

## 技术栈

### 前端与交互

| 技术                       | 职责                                            |
| -------------------------- | ----------------------------------------------- |
| React 19 + TypeScript      | 管理端界面与端到端类型约束。                    |
| Vite 7                     | 本地开发服务器和生产构建。                      |
| TanStack Router            | 文件路由、认证回跳、路由保护和 URL Query 状态。 |
| TanStack Query             | 唯一的服务端状态缓存。                          |
| TanStack Table             | 服务端分页、排序、筛选和表格交互。              |
| shadcn/ui + Tailwind CSS 4 | 组件与样式基础。                                |

### 数据、认证与权限

| 技术                  | 职责                                 |
| --------------------- | ------------------------------------ |
| Refine v5             | 数据访问、Form、认证接口和权限状态。 |
| Supabase Auth         | 邮箱密码认证、会话保持和密码重置。   |
| PostgreSQL + RLS      | 业务数据、约束、RBAC 与最终授权。    |
| Zod + React Hook Form | 表单 Schema、校验和类型推导。        |

### 质量与交付

| 技术           | 职责                                         |
| -------------- | -------------------------------------------- |
| Vitest         | 资源生成器和前端逻辑单元测试。               |
| pgTAP          | 数据库权限允许路径与拒绝路径测试。           |
| Playwright     | 认证、角色权限、CRUD、URL 状态和移动端 E2E。 |
| Docker Desktop | 仅承载本地 Supabase 服务。                   |
| GitHub Actions | 执行前端验证、数据库重放、RLS 和 E2E。       |
| Vercel         | 托管生产前端并提供 SPA fallback。            |

## 部署

v1 的参考生产路径是托管 Supabase + Vercel。

### 准备托管 Supabase

```bash
pnpm exec supabase login
pnpm exec supabase link --project-ref <project-ref>
pnpm exec supabase db push
pnpm db:types -- --linked
pnpm db:types -- --linked --check
pnpm bootstrap:admin
```

随后在 Supabase Auth 中配置 Vercel 的 Site URL，并将 `https://<domain>/reset-password` 加入 Redirect URLs。额外用户需要先在 Supabase Dashboard 中创建，再运行 `pnpm role:assign` 分配角色；项目不提供公开注册。

### 部署到 Vercel

仓库中的 `vercel.json` 已配置 `pnpm build`、`dist` 输出目录和 SPA fallback。Vercel 只需设置：

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Secret Key 仅在 `bootstrap:admin` 和 `role:assign` 的终端交互中使用。输入内容会被遮蔽，且不会写入文件、日志或前端包。线上冒烟测试需要使用者提供托管 Supabase 与 Vercel 的项目权限。

## 贡献

1. Fork 仓库并创建功能分支。
2. 在实现前阅读 [`PROJECT_RULES.md`](PROJECT_RULES.md) 和相关 [`prd.md`](prd.md) 范围。
3. 保持变更最小，并为行为变更添加可复现测试。
4. 运行 `pnpm verify`；涉及数据库、认证、权限、生成器或关键交互时运行 `pnpm verify:full`。
5. 提交变更并创建 Pull Request。

## 许可证

[MIT](LICENSE)，应用壳来源与固定版本见 [`UPSTREAM.md`](UPSTREAM.md)。
