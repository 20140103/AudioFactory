# Cloudflare 全栈部署指南

AudioFactory 完全运行在 **Cloudflare** 上，不再依赖 Supabase。

## 架构

```
                    Cloudflare Edge
┌─────────────────────────────────────────────────────┐
│  Workers (OpenNext)                                  │
│  ├── Next.js API Routes + Middleware                 │
│  ├── D1 — 用户、元数据、模板、分组                     │
│  ├── R2 — 音频文件                                   │
│  ├── KV — ISR 缓存 + API 限流                        │
│  └── Cookie 会话（SESSION_SECRET 签名 JWT）            │
└─────────────────────────────────────────────────────┘
```

| 组件 | Cloudflare | 说明 |
|------|------------|------|
| 认证 | Cookie + D1 `users` | scrypt 密码哈希，HTTP-only 会话 |
| 数据库 | D1 `audiofactory-db` | SQLite，迁移见 `migrations/` |
| 音频文件 | D1 `content_base64` | base64 编码存储，无需 R2 |
| ISR 缓存 | KV `NEXT_INC_CACHE_KV` | OpenNext 增量缓存 |
| 限流 | KV `RATE_LIMIT_KV` | 替代 Upstash |

## 首次部署

### 1. 创建资源

```bash
yarn wrangler d1 create audiofactory-db   # 若尚未创建
yarn wrangler kv namespace create audiofactory-RATE_LIMIT_KV
yarn wrangler kv namespace create audiofactory-NEXT_INC_CACHE_KV

# 在 Dashboard 启用 R2 后：
yarn wrangler r2 bucket create audiofactory-audio
```

将返回的 ID 写入 `wrangler.toml`，并取消 R2 绑定注释。

### 2. 数据库迁移

```bash
yarn db:migrate          # 远程 D1
yarn db:migrate:local    # 本地预览
```

### 3. Secrets

```bash
# 会话密钥（必填）
yarn wrangler secret put SESSION_SECRET
```

**TTS 语音合成**：默认使用 Microsoft Edge Read Aloud v1 API（免费，**无需 API Key**）。`wrangler.toml` 中 `TTS_PROVIDER=azure` 在无 Key 时自动走 Edge TTS。

如需使用官方 Azure Speech 订阅（按量计费/免费额度），可选配置：

```bash
yarn wrangler secret put AZURE_TTS_KEY
yarn wrangler secret put AZURE_TTS_REGION   # 例如 eastasia、eastus
```

### 4. 部署

```bash
yarn deploy
```

## 环境变量

见 `.env.example`。本地开发：

- `SESSION_SECRET` — 会话签名（生产必填）
- `NEXT_PUBLIC_TEST_MODE=true` — 无 D1 绑定时使用 Mock 数据

## 启用 R2 后

1. Dashboard → R2 → 启用并创建 `audiofactory-audio`
2. 取消 `wrangler.toml` 中 `AUDIO_FILES_BUCKET` 注释
3. 设置 `STORAGE_PROVIDER = "r2"`
4. 重新 `yarn deploy`

## 参考

- [Next.js on Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [Cloudflare D1](https://developers.cloudflare.com/d1/)
- [OpenNext Cloudflare](https://opennext.js.org/cloudflare)
