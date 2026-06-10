# 安全策略

AudioFactory 重视安全问题。如果你发现了安全漏洞，请**不要**在公开的 GitHub Issue 中披露。

## 报告方式

请通过以下方式私下报告：

1. 在 GitHub 上使用 **Security Advisories**（仓库 → Security → Report a vulnerability），或
2. 发送邮件至维护者（见仓库 `NEXT_PUBLIC_CONTACT_EMAIL` 或 README 中的联系方式）

请在报告中尽量包含：

- 漏洞类型与影响范围
- 复现步骤
- 受影响版本 / 分支
- 如有 PoC，请一并说明

## 响应时间

维护者将在 **72 小时内** 确认收到报告，并在合理时间内评估与修复。

## 范围

以下情况**不在**漏洞赏金 / 安全报告范围内：

- 未配置 Supabase 或 TTS 密钥导致的自托管部署问题（见 [docs/privacy-and-security.md](docs/privacy-and-security.md)）
- 在 `NODE_ENV=development` 下启用的 Mock / 模拟登录功能
- 依赖项的已知 CVE（请先确认项目是否实际受影响）

## 安全最佳实践（自托管）

部署前请务必阅读 [docs/privacy-and-security.md](docs/privacy-and-security.md)。

**生产环境最低要求：**

- 配置 Supabase URL 与 Anon Key
- **不要**设置 `ALLOW_TEST_MODE=true`
- **不要**在生产环境设置 `NEXT_PUBLIC_TEST_MODE=true`
- Service Role Key、TTS API Key 仅放在服务端环境变量中
- 启用 Supabase RLS，定期轮换密钥

## 许可证

本项目按 MIT 许可证开源；安全报告的处理遵循负责任披露原则。
