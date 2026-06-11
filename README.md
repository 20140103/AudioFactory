# AudioFactory

专业 AI 文本转语音（TTS）平台。支持访客快速体验、注册用户完整资产管理，以及多语言、多语音风格的高质量音频生成。

- **在线演示**：https://audiofactory.375911841.workers.dev
- **开源仓库**：https://github.com/20140103/AudioFactory
- **许可证**：MIT — Fork 或自托管前请阅读 [隐私与安全指南](docs/privacy-and-security.md)

## 项目简介

AudioFactory 是基于 **Next.js 15** 的全栈 Web 应用，完全部署在 **Cloudflare Workers** 上：

- **访客模式**：无需注册，试听 + 下载（每日下载配额，同一音频重复下载不计数）
- **注册用户**：音频库、分组、模板、批量生成、配额追踪、TTS 配置
- **可扩展 TTS 层**：Edge TTS（免费）/ Azure Speech（可选 Key），Mock 用于开发

---

## 功能概览

### 已实现

| 模块 | 说明 |
|------|------|
| **营销页** | 首页 `/`、功能介绍 `/features`，导航栏 GitHub 入口 |
| **访客生成** | `/generate` — 试听、下载；无保存；下载计次 |
| **用户认证** | 注册、登录、忘记/重置密码；Cookie 会话（JWT 签名） |
| **Onboarding** | 新用户引导 `/onboarding` |
| **仪表盘** | `/dashboard` — 用量概览与快捷入口 |
| **音频库** | `/library` — 卡片/列表切换、分组树、批量删除、ZIP 批量下载、编辑分组 |
| **音频生成** | 试听后再保存；预览会话 KV 缓存，避免重复传输大 payload |
| **批量生成** | `/batch-generate` — 批量任务与进度展示 |
| **模板管理** | `/templates` — 创建/编辑/删除参数模板 |
| **设置** | `/settings` — 账户、默认参数、通知偏好、修改密码 |
| **TTS 配置** | `/settings/tts` — Azure API Key 页面配置（存 D1） |
| **设计系统** | shadcn/ui + Tailwind，基础组件，WCAG 2.1 Level A 无障碍支持 |

### 进行中 / 待完善

| 模块 | 状态 |
|------|------|
| 批量生成 API | 占位（501），前端 UI 已完成 |
| R2 对象存储 | 当前音频存 D1 base64，R2 绑定预留中 |
| CI/CD | 手动 `yarn deploy`，自动化流水线待完善 |

---

## 技术架构

### 架构图

```
                    Cloudflare Edge
┌─────────────────────────────────────────────────────────────┐
│  Workers (@opennextjs/cloudflare + Next.js 15)               │
│  ├── App Router · API Routes · Middleware (Cookie Auth)      │
│  ├── D1 (audiofactory-db) — 用户、音频元数据、模板、分组      │
│  ├── KV — ISR 缓存 + API 限流 + 访客下载配额                  │
│  └── 音频内容 — D1 content_base64（可选 R2）                  │
└─────────────────────────────────────────────────────────────┘
                           │
                           ▼
                  TTS Providers
           Edge Read Aloud / Azure / Mock
```

### 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 框架 | Next.js 15 (App Router) | React 18、TypeScript strict |
| UI | Tailwind CSS、shadcn/ui、Lucide | — |
| 状态 | Zustand、React Context、TanStack Query | — |
| 校验 | Zod | API 与表单 |
| 数据库 | Cloudflare D1 | SQLite，迁移见 `migrations/` |
| 认证 | Cookie + `SESSION_SECRET` | scrypt 密码哈希 |
| 缓存/限流 | Cloudflare KV | ISR + 匿名/认证限流 + 访客配额 |
| TTS | 自研抽象层 | Edge / Azure / Mock |
| 部署 | Wrangler + @opennextjs/cloudflare | Edge 运行时 |

### 核心设计原则

1. **Cloudflare 原生**：D1 + KV + Workers，无 Supabase 依赖
2. **Test Mode**：开发环境 Mock 用户与数据（`lib/api/test-mode.ts`）
3. **统一 API 层**：`lib/api/` 标准响应、错误码、Zod 校验
4. **TTS 可插拔**：`lib/integrations/tts/` 工厂模式切换提供商

---

## 目录结构

```
AudioFactory/
├── app/
│   ├── (auth)/                   # 登录/注册/找回密码
│   ├── (main)/                   # 登录后主应用（侧边栏布局）
│   │   ├── dashboard/
│   │   ├── library/
│   │   ├── batch-generate/
│   │   ├── templates/
│   │   └── settings/             # 账户设置 + TTS 配置
│   ├── api/
│   │   ├── auth/
│   │   ├── audio/                # 生成、列表、下载、批量删除/下载
│   │   ├── guest/                # 访客下载配额
│   │   ├── groups/
│   │   ├── templates/
│   │   ├── settings/tts/
│   │   └── users/
│   ├── generate/                 # 音频生成（公开）
│   ├── features/
│   └── page.tsx                  # 首页
├── components/
│   ├── audio/                    # 音频卡片、编辑、删除
│   ├── auth/
│   ├── layout/                   # Header、Sidebar、Footer、GitHub 链接
│   └── ui/
├── lib/
│   ├── api/                      # 响应、校验、Test Mode
│   ├── auth/                     # 会话、Cookie
│   ├── db/                       # D1 数据访问
│   ├── guest/                    # 访客下载配额（KV）
│   ├── integrations/tts/       # TTS 抽象层
│   └── site-config.ts            # 联系邮箱、GitHub URL
├── migrations/                   # D1 SQL 迁移
├── docs/
│   └── cloudflare-deployment.md  # 部署指南
├── middleware.ts
├── wrangler.toml
└── package.json
```

---

## 页面与路由

| 路径 | 访问 | 说明 |
|------|------|------|
| `/` | 公开 | 产品首页 |
| `/features` | 公开 | 功能介绍 |
| `/generate` | 公开 | 音频生成（访客/登录均可） |
| `/login`、`/register` | 公开 | 认证页面 |
| `/dashboard` | 需登录 | 用户仪表盘 |
| `/library` | 需登录 | 音频库 |
| `/batch-generate` | 需登录 | 批量生成 |
| `/templates` | 需登录 | 参数模板 |
| `/settings` | 需登录 | 账户与偏好设置 |
| `/settings/tts` | 需登录 | TTS 提供商配置 |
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
| GET | `/api/auth/session` | 当前会话 |
| POST | `/api/audio/generate` | 生成/试听/保存（`save: false` 仅试听） |
| GET | `/api/audio/list` | 音频列表 |
| GET/PATCH/DELETE | `/api/audio/[id]` | 单条音频 |
| GET | `/api/audio/[id]/download` | 下载音频 |
| POST | `/api/audio/batch-delete` | 批量删除 |
| POST | `/api/audio/batch-download` | 批量下载（ZIP） |
| POST | `/api/audio/batch` | 批量生成（占位） |
| GET | `/api/guest/usage` | 访客今日下载次数 |
| POST | `/api/guest/download` | 记录访客下载（去重计次） |
| GET/POST | `/api/groups` | 分组 |
| GET/PATCH/DELETE | `/api/groups/[id]` | 分组操作 |
| GET/POST | `/api/templates` | 模板 |
| GET/PATCH/DELETE | `/api/templates/[id]` | 模板操作 |
| GET/PATCH | `/api/users/settings` | 用户设置与配额 |
| POST | `/api/users/password` | 修改密码 |
| GET/PATCH | `/api/settings/tts` | TTS 配置 |
| POST | `/api/users/onboarding` | 完成引导 |

---

## 数据库

使用 **Cloudflare D1**（SQLite），迁移文件位于 `migrations/`：

| 表名 | 说明 |
|------|------|
| `users` | 用户账户（邮箱 + 密码哈希） |
| `user_profiles` | 配额、偏好、引导状态 |
| `audio_files` | 音频元数据 + `content_base64` |
| `user_groups` | 用户分组 |
| `templates` | 参数模板 |
| `app_settings` | 应用级配置（如 TTS Key） |

```bash
yarn db:migrate        # 远程 D1
yarn db:migrate:local  # 本地预览
```

---

## 开发指南

### 环境要求

- Node.js 18+
- Yarn 1.x
- （可选）Wrangler — Cloudflare 本地预览与部署

### 快速开始

```bash
cd AudioFactory
yarn install
cp .env.example .env.local   # 填入 SESSION_SECRET 等
yarn dev
```

访问 [http://localhost:3000](http://localhost:3000)。

### 环境变量

| 变量 | 必填 | 说明 |
|------|------|------|
| `SESSION_SECRET` | 生产必填 | Cookie 会话签名，≥32 字符随机串 |
| `NEXT_PUBLIC_CONTACT_EMAIL` | 否 | 联系邮箱，默认 `support@xuzhen.top` |
| `NEXT_PUBLIC_GITHUB_URL` | 否 | GitHub 仓库链接 |
| `NEXT_PUBLIC_SITE_URL` | 否 | 站点 URL |
| `TTS_PROVIDER` | 否 | 默认 `azure`（无 Key 时走 Edge TTS） |
| `AZURE_TTS_KEY` / `AZURE_TTS_REGION` | 否 | 官方 Azure Speech 订阅 |
| `NEXT_PUBLIC_TEST_MODE` | 否 | 开发 Mock 模式 |
| `UPSTASH_*` | 否 | 无 KV 时的限流 fallback |

完整模板见 [.env.example](.env.example)。

### 常用命令

```bash
yarn dev          # 开发服务器
yarn build        # 生产构建
yarn lint         # ESLint
yarn preview      # Cloudflare 本地预览
yarn deploy       # 构建并部署到 Workers
yarn db:migrate   # D1 远程迁移
```

### 开发 / Mock 模式

`NEXT_PUBLIC_TEST_MODE=true` 时启用 Mock 用户与数据，便于无 D1 绑定的本地 UI 开发。**生产环境请勿启用。**

---

## 部署

目标平台：**Cloudflare Workers**。详细步骤见 [docs/cloudflare-deployment.md](docs/cloudflare-deployment.md)。

```bash
# 1. 配置 wrangler.toml 中的 D1 / KV binding
# 2. 设置 Secret
yarn wrangler secret put SESSION_SECRET

# 3. 数据库迁移
yarn db:migrate

# 4. 部署
yarn deploy
```

`wrangler.toml` 中已配置 `production` 与 `staging` 环境名。

---

## 隐私与安全

| 主题 | 说明 |
|------|------|
| **数据存储** | Cloudflare D1；用户数据按 `user_id` 隔离 |
| **密钥** | `SESSION_SECRET`、TTS Key 仅存 Secrets / D1，勿提交仓库 |
| **访客数据** | 无持久保存；下载配额按 IP + KV 记录 |
| **漏洞报告** | 见 [SECURITY.md](SECURITY.md) |

完整指南：[docs/privacy-and-security.md](docs/privacy-and-security.md)

---

## 相关文档

| 文档 | 路径 |
|------|------|
| Cloudflare 部署 | [docs/cloudflare-deployment.md](docs/cloudflare-deployment.md) |
| 隐私与安全 | [docs/privacy-and-security.md](docs/privacy-and-security.md) |
| 安全漏洞报告 | [SECURITY.md](SECURITY.md) |
| 组件说明 | [docs/components/README.md](docs/components/README.md) |

---

## 贡献

欢迎提交 Issue 与 Pull Request。提交前请：

1. 确认未包含密钥、`.env` 或个人隐私信息
2. 运行 `yarn lint` 通过
3. 安全相关问题请遵循 [SECURITY.md](SECURITY.md)

---

## 联系

- **邮箱**：`support@xuzhen.top`（可通过 `NEXT_PUBLIC_CONTACT_EMAIL` 覆盖）
- **GitHub**：https://github.com/20140103/AudioFactory

---

## License

[MIT](LICENSE) © AudioFactory Contributors
