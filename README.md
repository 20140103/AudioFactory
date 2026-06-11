# AudioFactory

专业 AI 文本转语音（TTS）平台。支持访客快速体验、注册用户完整资产管理，以及多语言、多语音风格的高质量音频生成。

> 本项目以 **MIT 许可证** 开源。Fork 或自托管前请阅读 [隐私与安全指南](docs/privacy-and-security.md)。

## 项目简介

AudioFactory 是一个基于 Next.js 15 的全栈 Web 应用，面向内容创作者、开发者和企业用户提供：

- **访客模式**：无需注册即可体验音频生成流程
- **注册用户**：音频库管理、分组、模板、批量生成、配额追踪
- **可扩展 TTS 层**：Azure TTS 与 Mock 提供商，便于开发与生产切换

项目采用 **Frontend-First** 开发策略：UI 与交互优先完成，后端集成按 Story 逐步接入。未配置 Supabase 时仍可在本地完整开发前端。

---

## 功能概览

### 已实现

| 模块 | 说明 |
|------|------|
| **营销页** | 首页 `/`、功能介绍 `/features` |
| **访客生成** | `/generate` — 文本输入、语言/语音/风格/语速、预览播放、下载、访客配额提示 |
| **用户认证** | 注册、登录、忘记/重置密码；弹窗式登录/注册；开发模式 **模拟登录** |
| **Onboarding** | 新用户引导 `/onboarding` |
| **仪表盘** | `/dashboard` — 用量概览与快捷入口 |
| **音频库** | `/library` — 左侧分组树 + 右侧列表视图，播放/下载/删除 |
| **批量生成** | `/batch-generate` — 批量任务与进度展示 |
| **模板管理** | `/templates` — 创建/编辑/删除参数模板 |
| **设计系统** | shadcn/ui + Tailwind，14+ 基础组件，WCAG 2.1 Level A 无障碍支持 |

### 进行中 / 待完成

| 模块 | 状态 |
|------|------|
| 真实 TTS API 集成（Story 1.5） | 前端已完成，后端待接入 Azure |
| Cloudflare 生产部署流水线 | 基础 `wrangler.toml` 已配置，CI/CD 待完善 |
| 设置页 `/settings` | 账户、默认参数、通知偏好、修改密码 |
| 配额管理、搜索过滤、系统管理等 Epic | 见 `_bmad-output/` 规划文档 |

---

## 技术架构

### 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                        客户端 (Browser)                      │
│  React 18 · Next.js App Router · Tailwind · shadcn/ui        │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                   Next.js 15 (Server)                        │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐ │
│  │ App Router  │  │ API Routes   │  │ Middleware (Auth)   │ │
│  │ SSR / RSC   │  │ /api/*       │  │ Supabase Session    │ │
│  └─────────────┘  └──────────────┘  └─────────────────────┘ │
└───────┬────────────────────┬──────────────────┬───────────────┘
        │                    │                  │
        ▼                    ▼                  ▼
┌───────────────┐   ┌────────────────┐   ┌──────────────────┐
│   Supabase    │   │  TTS Providers │   │ Upstash Redis    │
│ PostgreSQL    │   │  Azure / Mock  │   │ (Rate Limit)     │
│ Auth · Storage│   └────────────────┘   └──────────────────┘
└───────────────┘
        │
        ▼
┌───────────────────────────────────────────────────────────────┐
│              Cloudflare Workers (@opennextjs/cloudflare)       │
└───────────────────────────────────────────────────────────────┘
```

### 技术栈

| 层级 | 技术 | 版本/说明 |
|------|------|-----------|
| 框架 | Next.js (App Router) | 15.x |
| 语言 | TypeScript | 5.x，strict 模式 |
| UI | React、Tailwind CSS、shadcn/ui、Lucide Icons | — |
| 状态 | Zustand、React Context、TanStack Query | 客户端 / 全局 / 服务端状态 |
| 校验 | Zod | API 与表单输入 |
| 后端 | Supabase | PostgreSQL 元数据、Auth、RLS |
| 对象存储 | Cloudflare R2 | 音频文件（生产）；本地可回退 Supabase Storage |
| TTS | 自研抽象层 | Azure TTS + Mock Provider |
| 限流 | Cloudflare KV | API 限流（生产）；可选 Upstash fallback |
| 部署 | Cloudflare Workers | @opennextjs/cloudflare + Wrangler |

### 核心设计原则

1. **Frontend-First**：先完成 UI 与 Mock 数据，再对接真实 API
2. **Test Mode**：未配置 `NEXT_PUBLIC_SUPABASE_*` 时自动启用 Mock 用户与 Mock 数据
3. **统一 API 层**：`lib/api/` 提供标准响应格式、错误码与 Zod 校验
4. **TTS 可插拔**：`lib/integrations/tts/` 通过工厂模式切换 Azure / Mock

---

## 目录结构

```
AudioFactory/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 认证相关页面（登录/注册/找回密码）
│   │   ├── login/
│   │   ├── register/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   ├── (main)/                   # 登录后主应用（侧边栏布局）
│   │   ├── layout.tsx
│   │   ├── dashboard/            # 仪表盘
│   │   ├── library/              # 音频库
│   │   ├── batch-generate/       # 批量生成
│   │   └── templates/            # 模板管理
│   ├── api/                      # Route Handlers
│   │   ├── auth/                 # 登录、注册、登出、密码重置
│   │   ├── audio/                # 生成、列表、下载、删除、批量
│   │   ├── groups/               # 分组 CRUD
│   │   ├── templates/            # 模板 CRUD
│   │   └── users/onboarding/     # 引导完成状态
│   ├── generate/                 # 访客音频生成（公开）
│   ├── features/                 # 功能介绍页
│   ├── onboarding/               # 新用户引导
│   ├── components/               # 组件展示页（开发用）
│   ├── layout.tsx                # 根布局（Auth、Query、Toast）
│   ├── page.tsx                  # 首页
│   └── globals.css
├── components/
│   ├── audio/                    # 音频卡片、重命名、移动、删除
│   ├── auth/                     # 登录/注册表单与弹窗
│   ├── batch/                    # 批量生成进度
│   ├── layout/                   # Header、Sidebar、Footer、配额
│   ├── library/                  # 分组树、创建分组
│   ├── onboarding/               # 欢迎教程
│   ├── templates/                # 模板对话框
│   └── ui/                       # shadcn/ui 基础组件
├── lib/
│   ├── api/                      # 响应格式、错误、校验、Test Mode
│   ├── context/                  # AuthContext
│   ├── integrations/tts/         # TTS 抽象层（Azure、Mock）
│   ├── providers/                # React Query Provider
│   ├── supabase/                 # 客户端/服务端 Supabase 客户端
│   ├── types/                    # 数据库类型定义
│   ├── site-config.ts            # 站点配置（联系邮箱等）
│   └── utils.ts
├── supabase/
│   ├── migrations/               # SQL 迁移文件
│   ├── config.toml               # Supabase CLI 本地配置
│   └── README.md
├── docs/
│   ├── development-setup.md      # 开发环境详细说明
│   ├── design-system/            # 设计系统文档
│   └── components/               # 组件文档
├── _bmad-output/                 # BMAD 规划与 Story 文档（非运行时）
├── middleware.ts                 # Supabase 会话中间件
├── wrangler.toml                 # Cloudflare Workers 配置
├── next.config.mjs
├── tailwind.config.ts
├── components.json               # shadcn/ui 配置
├── .env.example                  # 环境变量模板
└── package.json
```

---

## 页面与路由

| 路径 | 访问 | 说明 |
|------|------|------|
| `/` | 公开 | 产品首页 |
| `/features` | 公开 | 功能介绍 |
| `/generate` | 公开 | 访客音频生成 |
| `/login`、`/register` | 公开 | 认证页面 |
| `/dashboard` | 需登录 | 用户仪表盘 |
| `/library` | 需登录 | 音频库（分组 + 列表） |
| `/batch-generate` | 需登录 | 批量生成 |
| `/templates` | 需登录 | 参数模板 |
| `/onboarding` | 需登录 | 新用户引导 |

---

## API 端点

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/login` | 登录 |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/logout` | 登出 |
| POST | `/api/auth/forgot-password` | 忘记密码 |
| POST | `/api/auth/reset-password` | 重置密码 |
| POST | `/api/audio/generate` | 生成音频 |
| GET | `/api/audio/list` | 音频列表 |
| GET/PATCH/DELETE | `/api/audio/[id]` | 单条音频操作 |
| GET | `/api/audio/[id]/download` | 下载音频 |
| POST | `/api/audio/batch` | 批量生成 |
| GET/POST | `/api/groups` | 分组列表 / 创建 |
| GET/PATCH/DELETE | `/api/groups/[id]` | 分组操作 |
| GET/POST | `/api/templates` | 模板列表 / 创建 |
| GET/PATCH/DELETE | `/api/templates/[id]` | 模板操作 |
| POST | `/api/users/onboarding` | 完成引导 |

---

## 数据库

Supabase PostgreSQL，主要表：

| 表名 | 说明 |
|------|------|
| `user_profiles` | 用户扩展信息（配额、偏好、引导状态） |
| `audio_files` | 音频元数据（`user_id` 为 NULL 表示访客临时文件） |
| `user_groups` | 用户分组 |
| `templates` | 参数模板 |

所有表启用 **RLS（行级安全）**：认证用户仅访问自己的数据；访客可创建/读取临时音频。

迁移文件：`supabase/migrations/20241218000000_initial_schema.sql`

---

## 开发指南

### 环境要求

- Node.js 18+
- Yarn 1.x（项目锁定 `packageManager`）
- （可选）Supabase CLI — 本地数据库与迁移
- （可选）Wrangler — Cloudflare 本地预览与部署

### 快速开始

```bash
# 克隆并进入项目
cd AudioFactory

# 安装依赖
yarn install

# 复制环境变量（可选，不配置也可跑前端）
cp .env.example .env.local

# 启动开发服务器
yarn dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

### 环境变量

| 变量 | 必填 | 说明 |
|------|------|------|
| `NEXT_PUBLIC_SUPABASE_URL` | 生产必填 | Supabase 项目 URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 生产必填 | Supabase 匿名 Key |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务端 API | Service Role Key（**仅服务端**，切勿暴露到客户端） |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 否 | 页脚联系邮箱，默认 `contact@example.com` |
| `NEXT_PUBLIC_TEST_MODE` | 否 | 开发 Mock 模式；**生产环境无效** |
| `ALLOW_TEST_MODE` | 否 | **危险**：仅隔离环境使用，公网部署禁止启用 |

更多说明见 [docs/development-setup.md](docs/development-setup.md)、[supabase/README.md](supabase/README.md) 与 [docs/privacy-and-security.md](docs/privacy-and-security.md)。

### 前端优先 / Mock 模式（仅开发环境）

未配置 Supabase 且 `NODE_ENV=development` 时：

- 可开发全部 UI、表单校验、响应式布局
- 登录弹窗提供 **「模拟登录（开发模式）」**（生产构建中不显示）
- API 与页面使用 `lib/api/test-mode.ts` 中的 Mock 数据
- `middleware.ts` 在开发环境下跳过认证重定向

**生产环境：**

- Mock / Test Mode **默认关闭**；必须配置 Supabase
- 未配置 Supabase 时，仅公开页面可访问，其余路由重定向至登录
- 切勿设置 `ALLOW_TEST_MODE=true` 或提交真实密钥到仓库

配置 Supabase 后：

- 真实注册/登录与会话管理
- 数据库读写与 RLS
- 需完成 Story 1.5 才能对接真实 TTS 生成

### 常用命令

```bash
yarn dev          # 开发服务器
yarn build        # 生产构建
yarn start        # 启动生产构建（Node）
yarn lint         # ESLint 检查
```

### Supabase 本地开发

```bash
supabase start              # 启动本地 Supabase
supabase db reset           # 重置并应用全部迁移
supabase db push              # 推送到远程项目
supabase gen types typescript --local > lib/types/database.ts
```

---

## 部署

目标平台：**Cloudflare Workers**，通过 `@opennextjs/cloudflare` 适配 Next.js 15。后端 API、Middleware、音频存储（R2）、限流（KV）均运行在 Cloudflare Edge。

详细步骤见 [docs/cloudflare-deployment.md](docs/cloudflare-deployment.md)。

### 配置文件

- `wrangler.toml` — Worker 名称、兼容日期、`nodejs_compat`
- `next.config.mjs` — `output: 'standalone'`

### 构建与部署

```bash
# 构建 OpenNext Cloudflare 产物
npx opennextjs-cloudflare build

# 本地预览（需 Wrangler）
npx wrangler dev

# 部署到 Cloudflare
npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
```

### 生产环境变量

在 Cloudflare Dashboard 或 Wrangler Secrets 中配置（**使用 Secrets，勿写入 wrangler.toml**）：

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- （按需）`AZURE_TTS_KEY`、`UPSTASH_REDIS_REST_URL` 等

部署前请对照 [docs/privacy-and-security.md](docs/privacy-and-security.md) 中的 Fork 清单。

`wrangler.toml` 中已预留 `production` 与 `staging` 环境。

---

## 隐私与安全

AudioFactory 处理用户账户、文本内容与音频文件。自托管时，你作为数据控制者需对最终用户负责。

| 主题 | 说明 |
|------|------|
| **数据存储** | Supabase PostgreSQL + Storage；RLS 隔离用户数据 |
| **密钥** | Service Role、TTS Key 仅服务端；勿提交 `.env.local` |
| **Mock 模式** | 仅开发环境；生产默认关闭 |
| **第三方** | Supabase、Azure TTS、Cloudflare 等可能处理用户数据 |
| **漏洞报告** | 见 [SECURITY.md](SECURITY.md)，请勿公开披露 |

完整指南：[docs/privacy-and-security.md](docs/privacy-and-security.md)

---

## 相关文档

| 文档 | 路径 |
|------|------|
| **隐私与安全** | [docs/privacy-and-security.md](docs/privacy-and-security.md) |
| 安全漏洞报告 | [SECURITY.md](SECURITY.md) |
| **Cloudflare 部署** | [docs/cloudflare-deployment.md](docs/cloudflare-deployment.md) |
| 数据库迁移 | [supabase/README.md](supabase/README.md) |
| 组件说明 | [docs/components/README.md](docs/components/README.md) |
| 配色方案 | [docs/design-system/color-palette.md](docs/design-system/color-palette.md) |
| 架构与 Story 规划 | `_bmad-output/architecture.md`、`_bmad-output/project-progress-report.md` |
| AI 开发规范 | `_bmad-output/project-context.md` |

---

## 贡献

欢迎提交 Issue 与 Pull Request。提交前请：

1. 确认未包含密钥、`.env` 或个人隐私信息
2. 运行 `yarn lint` 通过
3. 安全相关问题请遵循 [SECURITY.md](SECURITY.md)

---

## 联系

联系邮箱通过环境变量 `NEXT_PUBLIC_CONTACT_EMAIL` 配置（默认 `contact@example.com`），用于页脚展示与安全问题反馈。

---

## License

[MIT](LICENSE) © AudioFactory Contributors
