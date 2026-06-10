# 隐私与安全指南

本文档面向 **Fork / 自托管 AudioFactory** 的开发者与运维人员，说明数据处理方式与安全配置要求。

## 数据收集与存储

### 用户数据

| 数据类型 | 存储位置 | 说明 |
|----------|----------|------|
| 账户（邮箱、密码哈希） | Supabase Auth | 由 Supabase 管理，本项目不自行存储明文密码 |
| 用户配置与配额 | PostgreSQL `user_profiles` | RLS 隔离，用户仅可访问自己的记录 |
| 音频元数据 | PostgreSQL `audio_files` | 含源文本、语音参数等 |
| 音频文件 | Supabase Storage | 路径记录在 `storage_path` |
| 访客临时数据 | PostgreSQL（`user_id = NULL`） | 临时音频，需定期清理 |

### 第三方服务

自托管时，以下服务可能处理用户数据（取决于你的配置）：

- **Supabase** — 数据库、认证、对象存储
- **Azure Cognitive Services (TTS)** — 文本内容会发送至 Azure 进行合成（若启用）
- **Cloudflare** — 托管与 CDN（若部署至 Workers）
- **Upstash Redis** — API 限流（若启用）

Fork 后请更新你的**隐私政策**，向最终用户说明实际使用的第三方与数据流向。

## 密钥管理

### 可以暴露到浏览器（`NEXT_PUBLIC_*`）

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase 设计为可在客户端使用，**必须**配合 RLS
- `NEXT_PUBLIC_CONTACT_EMAIL` — 公开联系邮箱

### 仅服务端（切勿加 `NEXT_PUBLIC_` 前缀）

| 变量 | 风险 |
|------|------|
| `SUPABASE_SERVICE_ROLE_KEY` | 绕过 RLS，等同数据库管理员权限 |
| `AZURE_TTS_KEY` | 可产生 API 费用 |
| `UPSTASH_REDIS_REST_TOKEN` | 可读写 Redis |

### 禁止提交到 Git

- `.env.local`、`.env` 及任何含真实密钥的文件
- `*.pem`、`*.p8`、`*.key`
- Wrangler 本地状态目录 `.wrangler/`

仓库已配置 `.gitignore`，提交前请运行 `git status` 确认无密钥文件。

## 开发与生产环境隔离

### Mock / Test Mode

| 功能 | 开发环境 | 生产环境 |
|------|----------|----------|
| `isTestMode()` API Mock | 未配置 Supabase 时可用 | **默认关闭** |
| 模拟登录按钮 | 仅 `NODE_ENV=development` | 不显示 |
| `localStorage` Mock 用户 | 仅开发环境 | 不写入 |
| `ALLOW_TEST_MODE=true` | 可用于 CI | **禁止**在公网部署 |

生产环境**必须**配置 Supabase；未配置时，中间件仅允许访问公开页面（首页、生成页、登录等），其余路由重定向至登录。

### Supabase Row Level Security (RLS)

所有业务表启用 RLS。部署后请验证：

1. 用户 A 无法读取用户 B 的 `audio_files`、`user_groups`、`templates`
2. Service Role Key 仅用于受信任的服务端 Route Handler
3. 匿名用户策略符合你的产品需求（访客临时音频）

迁移定义见 `supabase/migrations/`。

## API 安全

- 输入校验：API Route 使用 Zod schema（`lib/api/validation.ts`）
- 统一错误响应：避免向客户端泄露堆栈或内部路径（`lib/api/errors.ts`）
- 限流：生产环境建议配置 Upstash Redis + `@upstash/ratelimit`
- 认证：受保护 API 应校验 Supabase 会话，勿仅依赖客户端 `user` 状态

## Fork 清单

Fork 并公开部署前，建议完成：

- [ ] 替换 `NEXT_PUBLIC_CONTACT_EMAIL` 为你的联系邮箱
- [ ] 创建独立的 Supabase 项目，运行迁移
- [ ] 配置 Cloudflare / 其他平台的环境变量（Secrets，非明文）
- [ ] 确认生产环境未启用 Test / Mock 模式
- [ ] 编写并发布面向最终用户的隐私政策与服务条款
- [ ] 如面向欧盟用户，评估 GDPR 合规（数据导出、删除请求等）

## 漏洞报告

见根目录 [SECURITY.md](../SECURITY.md)。
