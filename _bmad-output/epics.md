---
stepsCompleted: [1, 2, 3, 4]
inputDocuments: ['_bmad-output/prd.md', '_bmad-output/architecture.md']
epicsApproved: true
epicsCount: 13
storiesCreated: true
storiesRefined: true
improvementsApplied: ['story-granularity', 'design-system', 'database-requirements', 'nfr-references', 'polling-clarification', 'database-operations', 'pagination-strategy', 'admin-role-identification']
---

# AudioFactory - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for AudioFactory, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

**FR1:** 访客可以在不注册或登录的情况下访问音频生成功能

**FR2:** 访客可以在不进行身份验证的情况下完成核心音频生成工作流（输入文本、选择参数、生成、预览、下载）

**FR3:** 用户可以使用邮箱和密码注册账户

**FR4:** 注册用户可以登录其账户

**FR6:** 注册用户可以退出其账户

**FR7:** 用户可以在忘记密码时重置密码

**FR7:** 系统对访客强制执行体验限制（文本长度限制、每日生成数量限制、语音选择限制）

**FR8:** 当访客尝试访问需要身份验证的功能时，系统显示清晰的注册提示

**FR9:** 注册用户可以访问完整功能（无限生成、完整语音目录、资产管理）

**FR10:** 系统在页面交互之间维护用户会话状态

**FR11:** 管理员可以访问具有提升权限的独立管理界面

**FR13:** 用户可以输入文本进行音频生成（嵌入式设备用例为 1-10 个字符）

**FR14:** 用户可以从可用语言选项中选择音频生成的语言

**FR15:** 用户可以从可用语音选项中选择音频生成的语音特征

**FR16:** 用户可以选择音频生成的风格参数（如果 TTS 提供商支持）

**FR17:** 用户可以调整音频生成的语音速率/速度

**FR18:** 用户可以使用选定的文本和参数启动音频生成

**FR19:** 系统使用配置的 TTS 提供商从文本生成音频文件

**FR20:** 用户可以在下载前预览/播放生成的音频

**FR21:** 用户可以单独下载生成的音频文件

**FR22:** 注册用户可以在单个界面中输入多个文本条目以进行顺序生成

**FR23:** 系统在顺序生成期间显示每个文件的进度指示

**FR24:** 系统优雅地处理生成错误，并为常见错误场景提供用户反馈（配额耗尽、TTS API 失败、网络超时、无效参数、服务不可用）

**FR25:** 系统在生成前验证文本输入和参数选择

**FR26:** 注册用户可以查看他们之前生成的所有音频文件列表

**FR27:** 注册用户可以查看每个音频文件的元数据（生成日期、源文本、使用的参数、时长）

**FR28:** 注册用户可以重新下载之前生成的音频文件

**FR29:** 注册用户可以从其库中删除音频文件（单文件删除时显示确认提示）

**FR30:** 注册用户可以重命名/编辑音频文件的标题

**FR31:** 系统为注册用户持久存储音频文件

**FR32:** 访客无法保存或访问之前生成的音频文件（无持久存储）

**FR33:** 系统跟踪所有注册用户音频文件的生成历史和元数据

**FR34:** 注册用户可以创建命名分组以组织音频文件

**FR35:** 注册用户可以在生成期间将音频文件分配到分组

**FR36:** 注册用户可以在生成后将现有音频文件分配到分组

**FR37:** 注册用户可以查看按分组组织的音频文件

**FR38:** 注册用户可以重命名分组

**FR39:** 注册用户可以删除空分组

**FR40:** 注册用户可以查看音频文件属于哪个分组

**FR41:** 注册用户可以在分组之间移动音频文件

**FR42:** 注册用户可以从分组中移除音频文件（不删除文件）

**FR43:** 注册用户可以将当前参数配置（语言、语音、风格、速度）保存为可重用模板

**FR44:** 注册用户可以为保存的模板命名以便识别

**FR45:** 注册用户可以将保存的模板应用到新的音频生成

**FR46:** 注册用户可以在应用模板之前预览模板参数

**FR47:** 注册用户可以在应用模板后修改模板参数（在生成之前）

**FR48:** 注册用户可以查看他们所有保存的模板列表

**FR49:** 注册用户可以删除保存的模板

**FR50:** 应用模板时，用户可以查看将使用哪些参数

**FR51:** 注册用户可以按文本内容搜索音频文件（全文搜索）

**FR52:** 注册用户可以按生成日期范围过滤音频文件

**FR53:** 注册用户可以按分组成员资格过滤音频文件

**FR54:** 注册用户可以按使用的语音特征过滤音频文件

**FR55:** 系统提供与查询条件匹配的相关音频文件的搜索结果（以列表或卡片格式显示，带可排序选项）

**FR56:** 用户可以清除搜索和过滤条件以查看所有文件

**FR57:** 注册用户可以查看其当前配额状态（剩余字符数或生成数、使用统计、配额到期日期）

**FR58:** 系统跟踪并显示注册用户的配额使用情况（基于字符或基于生成的配额，取决于配置）

**FR59:** 系统在音频生成期间强制执行配额限制

**FR60:** 系统在允许生成之前验证配额可用性

**FR61:** 当配额不足或耗尽时，系统通知用户

**FR62:** 管理员可以查看所有用户的配额使用情况

**FR63:** 管理员可以调整单个用户的配额分配

**FR64:** 管理员可以查看系统范围的使用统计和分析

**FR65:** 管理员可以访问独立于用户界面的专用管理界面

**FR66:** 管理员可以查看所有注册用户的列表

**FR67:** 管理员可以按注册日期、状态或其他条件搜索和过滤用户

**FR68:** 管理员可以查看详细的用户信息（账户详情、生成历史、使用统计）

**FR69:** 管理员可以管理用户账户（激活、停用、修改权限）

**FR70:** 管理员可以配置 TTS 提供商设置（API 密钥、默认参数）

**FR71:** 管理员可以管理系统范围的配置参数

**FR72:** 管理员可以查看平台使用分析和报告

**FR73:** 管理员可以监控系统健康和性能指标

**FR74:** 管理员可以调查和解决用户报告的问题

**FR75:** 管理员可以审查生成的音频内容元数据以进行审核

**FR76:** 管理员可以管理存储使用和清理策略

**FR77:** 系统维护所有管理员操作的审计日志（用户管理、配置更改、配额调整）

**FR78:** 管理员可以查看审计日志以进行合规和故障排除

**FR79:** 新注册用户在首次设置期间会收到指导

**FR80:** 系统为新用户提供可选的欢迎教程（可以跳过或稍后访问）

**FR81:** 用户可以访问显示其最近活动的仪表板（最近生成、最近分组、最近模板）和音频资源（总文件数、配额状态、快速操作）

**FR82:** 当操作失败时，系统显示清晰的错误消息，针对不同错误类型提供具体指导（配额耗尽、API 失败、网络问题、验证错误）

**FR83:** 系统在音频生成过程中提供有用的反馈（进度指示器、预计剩余时间）

**FR84:** 界面响应式适应不同的屏幕尺寸（桌面、平板、移动）

**FR85:** 系统支持键盘导航以实现可访问性

**FR86:** 系统为用户操作提供清晰的视觉反馈（加载状态、成功指示器）

**FR87:** 注册用户可以通过直观的交互流程创建分组（模态对话框、内联编辑或专用分组管理界面）

**FR88:** 系统与至少一个 TTS 提供商 API 集成（Azure、Google、百度或讯飞）

**FR89:** 系统支持在 TTS 提供商之间切换或添加新提供商，而无需重大代码更改

**FR90:** 系统通过适当的身份验证和授权安全存储用户数据

**FR91:** 系统在具有适当访问控制的安全云存储中存储音频文件（用于已认证访问的带签名 URL 的私有存储，适用于共享内容的公共 URL）

**FR92:** 系统维护所有用户生成的内容和配置的数据完整性

**FR93:** 注册用户可以标准格式导出其音频文件和元数据（文件的 ZIP 归档，元数据的 JSON 或 CSV）

**FR94:** 系统为用户内容和配置提供数据备份功能

**FR95:** 注册用户可以从备份恢复其数据（如果备份功能可用）

**FR96:** 系统可以通知用户重要事件（配额不足/耗尽、生成完成、系统维护）

**FR97:** 注册用户可以配置通知偏好（电子邮件通知、应用内通知）

**FR98:** 系统支持多种界面语言（用户界面本地化）

**FR99:** 用户可以选择其首选的界面语言

**FR100:** 注册用户可以使用第三方 OAuth 提供商注册账户（第 2 阶段）

**FR101:** 注册用户可以在并行批量操作中生成多个音频文件（第 2 阶段）

**FR102:** 注册用户可以批量下载多个音频文件（第 2 阶段）

**FR103:** 注册用户可以使用高级分组功能（嵌套分组、自定义标签、批量组织）（第 2 阶段）

**FR104:** 注册用户可以编辑模板并与其他用户分享（第 2 阶段）

**FR105:** 系统支持同时使用多个 TTS 提供商，并提供提供商选择（第 2 阶段）

**FR106:** 注册用户可以使用具有多个条件和复杂过滤器的高级搜索（第 2 阶段）

**FR107:** 管理员可以管理订阅层级和定价模型（第 2 阶段+）

**FR108:** 系统为开发者提供 API 访问以集成 AudioFactory 功能（第 3 阶段）

**FR109:** 系统支持用于共享音频资产的团队协作功能（第 3 阶段）

**FR110:** 系统为管理员提供内容审核工作流（第 2 阶段+）

**FR111:** 系统支持使用 Server-Sent Events 或 WebSocket 进行实时进度更新（第 2 阶段）

### NonFunctional Requirements

**NFR-P1:** 音频生成请求在提交到音频文件可用性之间在 5 秒内完成（95 百分位），平均响应时间低于 3 秒

**NFR-P2:** 在标准宽带连接（3G 等效或更好）上，初始页面加载时间少于 2 秒

**NFR-P3:** 搜索和过滤操作在 1 秒内返回结果（95 百分位）

**NFR-P4:** 音频文件下载在用户请求后 1 秒内启动

**NFR-P5:** 对于拥有最多 1000 个音频文件的用户，仪表板和音频库视图在 1.5 秒内渲染

**NFR-P6:** 顺序批量生成处理文件，每 2 秒或更短时间更新进度

**NFR-P7:** 非生成操作的 API 路由响应时间低于 500ms（身份验证、元数据检索、文件列表）

**NFR-P8:** 系统同时支持最多 10 个并发音频生成请求，无性能下降

**NFR-S1:** 所有数据传输使用 HTTPS/TLS 1.2 或更高版本的加密

**NFR-S2:** 用户密码使用 Supabase Auth 密码策略（或等效的行业标准哈希算法，如 bcrypt、argon2，具有适当的盐轮数）进行保护

**NFR-S3:** 用户身份验证会话在 24 小时不活动后过期，或最长持续 7 天（"记住我"功能可延长持续时间）

**NFR-S4:** 音频文件存储在私有云存储中，访问仅限于已认证的文件所有者和授权管理员

**NFR-S5:** 文件访问 URL 使用签名的、有时间限制的令牌（在 1 小时内过期）以确保安全访问

**NFR-S6:** 用户数据和音频文件元数据使用 Supabase 加密功能（或等效的加密标准）在静态时加密

**NFR-S7:** API 密钥和敏感配置数据使用环境变量或安全密钥管理安全存储

**NFR-S8:** 系统实施速率限制以防止滥用（例如，每个用户每分钟 100 个请求用于生成端点，不包括自动重试）

**NFR-S9:** 用户输入经过验证和清理以防止注入攻击（SQL 注入、XSS、命令注入）

**NFR-S10:** 系统记录与安全相关的事件（失败的登录尝试、未经授权的访问尝试、权限提升）

**NFR-S11:** 用户数据处理符合适用的数据保护法规（欧盟用户的 GDPR 原则、数据最小化、删除权）

**NFR-SC1:** 系统支持每月 100 名新用户的 MVP 规模，性能稳定

**NFR-SC2:** 系统架构支持扩展到 10 倍用户增长（每月 1,000 名新用户），性能下降少于 10%

**NFR-SC3:** 音频文件存储可扩展以支持每个注册用户平均 100 个文件，无存储瓶颈

**NFR-SC4:** 常见数据库查询（列表视图、搜索、过滤）在最多 10,000 名注册用户和 100 万条音频文件记录的情况下保持高性能（低于 2 秒）

**NFR-SC5:** 系统处理 2 倍正常负载的流量峰值，无服务降级

**NFR-SC6:** TTS API 集成支持多个并发请求，具有自动重试和回退机制

**NFR-SC7:** 存储容量可以在不更改应用程序代码的情况下扩展（云存储自动扩展）

**NFR-R1:** 平台正常运行时间保持在 99% 或更高（不包括计划维护窗口）

**NFR-R2:** 音频生成成功率为 95% 或更高（不包括用户输入错误、配额耗尽和超过 30 秒的网络超时）

**NFR-R3:** 系统为临时 TTS API 失败实施自动重试逻辑（最多 3 次重试，指数退避，总超时不超过 90 秒）

**NFR-R4:** 数据库操作具有事务完整性以防止数据损坏

**NFR-R5:** 系统为所有失败场景提供优雅的错误处理和用户友好的错误消息

**NFR-R6:** 关键操作（用户注册、音频生成、文件存储）具有回滚功能以进行故障恢复

**NFR-R7:** 系统维护数据备份，恢复点目标（RPO）为 24 小时，恢复时间目标（RTO）为 4 小时（MVP 阶段可能有放宽的要求）

**NFR-R8:** 计划维护窗口安排在低流量期间，并提前通知用户（24 小时以上）

**NFR-R9:** 系统监控关键故障并发出警报（TTS API 中断、存储故障、数据库连接问题）

**NFR-R10:** 健康检查端点可用于监控系统状态

**NFR-A1:** Web 应用程序符合 WCAG 2.1 Level A 标准

**NFR-A2:** 所有交互元素都可通过键盘导航，无需鼠标交互

**NFR-A3:** 界面与屏幕阅读器兼容（适当的 ARIA 标签、语义 HTML、图像的 alt 文本）

**NFR-A4:** 颜色对比度符合 WCAG 2.1 Level AA 标准（普通文本 4.5:1，大文本 3:1）

**NFR-A5:** 表单输入具有关联标签和清晰的错误消息

**NFR-A6:** 音频预览控件包括文本替代和键盘快捷键

**NFR-A7:** 界面支持浏览器缩放高达 200%，不会破坏布局或功能

**NFR-A8:** 焦点指示器对键盘导航清晰可见

**NFR-I1:** TTS 提供商 API 集成支持至少一个提供商（Azure、Google、百度或讯飞），调用成功率为 95% 以上

**NFR-I2:** TTS API 调用包括超时处理（最多 30 秒）以防止挂起请求

**NFR-I3:** 系统实施提供商抽象层，以支持未来的多提供商支持，无需重大重构

**NFR-I4:** TTS API 失败得到优雅处理，提供用户通知和可选的重试选项

**NFR-I5:** 与 Supabase 服务（Auth、Database、Storage）的集成取决于 Supabase SLA（99% 以上的可用性）。系统监控 Supabase 服务状态并实施适当的回退策略

**NFR-I6:** 外部 API 依赖项具有服务不可用时的回退策略

**NFR-I7:** API 响应格式经过标准化并在处理前进行验证

**NFR-U1:** 新用户可以在没有外部文档或培训的情况下完成首次音频生成

**NFR-U2:** 错误消息清晰、可操作，并使用用户友好的语言编写（避免技术术语）

**NFR-U3:** 界面为复杂功能提供上下文帮助和工具提示（模板、分组、批量操作）

**NFR-U4:** 对于超过 1 秒的操作，显示加载状态和进度指示器

**NFR-U5:** 系统在技术上可行的情况下为破坏性操作提供撤销/重做功能

**NFR-U6:** 移动和平板界面通过响应式设计适配保持核心功能

**NFR-M1:** 代码遵循由工具（ESLint、Prettier 或等效工具）强制执行的统一风格指南，并包含复杂逻辑的文档

**NFR-M2:** 系统使用结构化日志记录进行调试和监控（JSON 格式，包含日志级别、请求 ID、用户 ID、时间戳和上下文信息）

**NFR-M3:** 配置值外部化（环境变量、配置文件）以实现部署灵活性

**NFR-M4:** 数据库模式更改进行版本控制并支持迁移脚本

**NFR-M5:** API 端点进行版本控制，以支持未来更改而不破坏现有集成

**NFR-B1:** 应用程序支持主要浏览器的最新 2 个版本（Chrome、Firefox、Safari、Edge）

**NFR-B2:** 核心功能在桌面（1920px、1440px、1280px 断点）、平板（768px、1024px）和移动（375px、414px）屏幕尺寸上工作

**NFR-B3:** 音频播放使用 HTML5 Audio API，并为不支持的浏览器提供回退

**NFR-B4:** 应用程序在启用 JavaScript 的情况下提供核心功能。对于没有 JavaScript 的浏览器，系统提供降级体验或关于 JavaScript 要求的清晰消息

**NFR-B5:** 平板和移动设备支持触摸交互

**NFR-O1:** 系统实施应用程序性能监控（APM）以跟踪响应时间、错误率和资源利用率

**NFR-O2:** 系统跟踪关键错误并发出警报（应用程序错误、API 失败、数据库问题），具有适当的严重性级别

**NFR-O3:** 系统收集匿名用户行为分析以了解使用模式并识别改进机会

**NFR-O4:** 系统提供健康检查端点以监控系统状态和依赖项健康（数据库、存储、TTS API）

**NFR-O5:** 系统维护关键绩效指标的指标仪表板（生成成功率、平均响应时间、用户活动、错误率）

**NFR-T1:** 单元测试覆盖至少 70% 的业务逻辑代码（关键路径覆盖率更高）

**NFR-T2:** 集成测试覆盖所有关键用户工作流（注册、登录、音频生成、文件管理）

**NFR-T3:** 端到端测试覆盖主要用户旅程（访客生成、注册用户工作流、管理操作）

**NFR-T4:** 性能测试建立基线指标，并作为回归测试的一部分运行以防止性能下降

**NFR-T5:** 系统在 CI/CD 管道中包含自动化测试，在部署前运行测试

**NFR-DC1:** 关键操作（用户注册、音频生成、文件存储）保持强一致性

**NFR-DC2:** 非关键操作（元数据更新、搜索索引）可以使用最终一致性，具有可接受的时间窗口（用户可见更新在 5 秒内）

**NFR-D1:** 系统使用 CI/CD 管道进行自动化测试和部署

**NFR-D2:** 部署策略支持零停机部署（蓝绿、金丝雀或等效策略）

**NFR-D3:** 系统维护独立的环境（开发、预发布、生产），具有适当的访问控制

**NFR-D4:** 配置管理支持特定于环境的设置，无需代码更改

**NFR-D5:** 回滚程序已记录并经过测试，以便从部署问题中快速恢复

**NFR-PB1:** 核心应用程序功能的初始 JavaScript bundle 大小低于 500KB（gzip 压缩后）

**NFR-PB2:** 初始页面加载包括不超过 10 个关键资源的 HTTP 请求

**NFR-PB3:** 图像和媒体资源经过优化（压缩、适当格式）以最小化加载时间

**NFR-PB4:** 系统为非关键资源实施懒加载（图像、路由的代码拆分）

### Additional Requirements

**Starter Template Requirement:**
- Use Vercel Next.js Supabase Starter for project initialization
- Command: `npx create-next-app@latest audiofactory --example https://github.com/vercel/next.js/tree/canary/examples/with-supabase`
- This impacts Epic 1 Story 1 (Project Initialization)

**Infrastructure & Deployment:**
- Deploy to Cloudflare Workers using OpenNext Adapter
- Configure `wrangler.toml` for Cloudflare deployment
- Set up environment variables for Cloudflare
- Use Cloudflare Analytics for performance monitoring

**Database Setup:**
- Initialize Supabase project
- Use Supabase CLI for migrations (`supabase migration new`, `supabase db push`)
- Set up Row Level Security (RLS) policies for `anon` role (guest mode)
- Create initial database schema with proper constraints

**TTS Provider Integration:**
- Implement TTS provider abstraction layer (adapter pattern)
- Support at least one TTS provider for MVP (Azure, Google, Baidu, or iFlytek)
- Architecture must support future multi-provider support without major refactoring
- Implement timeout handling (max 30 seconds) for TTS API calls
- Implement automatic retry logic (max 3 retries, exponential backoff, total timeout max 90 seconds)

**Authentication & Authorization:**
- Use `anon` role for guest mode (unauthenticated access)
- Configure middleware for route protection (public, protected, auth routes)
- Implement cookie-based authentication using `supabase-ssr`
- Support session management (24 hours inactivity or max 7 days with "remember me")

**API Design:**
- Use RESTful API with Next.js App Router Route Handlers
- Organize API routes by feature modules (`/api/audio/generate`, `/api/audio/list`)
- Implement standardized response format (`{ status, data, message }` or `{ status, error: { code, message, details } }`)
- Implement unified error handling utility functions

**Rate Limiting:**
- Use `@upstash/ratelimit` + Redis for rate limiting
- Implement tiered limits (anonymous/authenticated/admin)
- Anonymous users: Stricter limits (e.g., 10 requests per minute)
- Authenticated users: 100 requests per minute for generation endpoints
- Admin: Higher limits or exemptions

**State Management:**
- Use hybrid approach: React Context (global, infrequent), Zustand (complex/frequent client-side), React Query (server state)
- React Context: User authentication status, quota information, theme settings
- Zustand: Audio generation progress, batch operation state, UI state
- React Query: Audio file lists, group lists, template lists, user profile data

**Component Architecture:**
- Organize components by feature modules
- Distinguish Server Components (data fetching, static content) vs Client Components (interactive features, state management)
- Component organization: `components/ui/`, `components/audio/`, `components/layout/`, `components/features/`

**Performance Optimization:**
- Use dynamic imports for lazy loading non-critical components
- Use `@next/bundle-analyzer` to monitor bundle size
- Optimize library imports (avoid importing entire libraries)
- Initial bundle size < 500KB (gzip compressed)

**Real-time Updates:**
- Use polling for MVP (update every 2 seconds)
- Architecture must support future SSE (Server-Sent Events) upgrade
- API route design must support SSE upgrade
- Progress status needs queryable endpoints (for polling)

**Error Handling:**
- Implement comprehensive error boundaries
- Provide user-friendly error messages
- Implement retry mechanisms for failed operations
- Log errors for monitoring

**Security:**
- Implement input validation and sanitization (Zod schemas)
- Use Supabase encryption for data at rest
- Use signed, time-limited URLs (1 hour expiry) for file access
- Implement security event logging (failed login attempts, unauthorized access, privilege escalation)

**Monitoring & Observability:**
- Implement application performance monitoring (APM)
- Track key errors and send alerts
- Collect anonymous user behavior analytics
- Provide health check endpoints
- Maintain metrics dashboard (generation success rate, average response time, user activity, error rate)

**Testing:**
- Unit tests: At least 70% coverage of business logic code
- Integration tests: Cover all critical user workflows
- E2E tests: Cover main user journeys
- Performance tests: Establish baseline metrics
- CI/CD: Include automated tests in pipeline

**File Organization:**
- App Router: `app/` directory with route groups and API routes
- Components: `components/` organized by feature and type
- Libraries: `lib/` organized by purpose (api, utils, stores, etc.)
- Types: `lib/types/` for TypeScript definitions
- Schemas: `lib/schemas/` for Zod validation schemas
- Tests: Co-located component tests, `tests/integration/`, `tests/e2e/`

**Development Workflow:**
- Use Supabase CLI for local development (`supabase start`)
- Use Next.js dev server (`npm run dev`)
- Hot reload for components and API routes
- Build command: `npm run build` (uses OpenNext adapter for Cloudflare)

**CI/CD:**
- Use GitHub Actions + Cloudflare Wrangler for deployment
- Support zero-downtime deployment (blue-green, canary, or equivalent)
- Maintain separate environments (development, staging, production)
- Support environment-specific configuration without code changes
- Document and test rollback procedures

### FR Coverage Map

**Epic 0: 技术准备阶段 - 项目初始化和基础设施**
- FR88: TTS 提供商 API 集成
- FR89: TTS 提供商抽象层支持
- FR90: 安全存储用户数据
- FR91: 安全云存储音频文件
- FR92: 数据完整性维护

**Epic 1: 访客音频生成体验**
- FR1: 访客访问音频生成功能
- FR2: 访客完成核心音频生成工作流
- FR7: 访客体验限制（文本长度、每日生成、语音选择）
- FR8: 访客注册提示
- FR13: 文本输入（1-10 个字符）
- FR14: 语言选择
- FR15: 语音特征选择
- FR16: 风格参数选择
- FR17: 语音速率/速度调整
- FR18: 启动音频生成
- FR19: TTS 提供商生成音频
- FR20: 音频预览/播放
- FR21: 单独下载音频文件
- FR24: 错误处理和用户反馈
- FR25: 文本和参数验证
- FR32: 访客无持久存储

**Epic 2: 用户认证和账户管理**
- FR3: 邮箱密码注册
- FR4: 用户登录
- FR6: 用户退出
- FR7: 密码重置
- FR10: 会话状态维护
- FR79: 新用户首次设置指导（onboarding）
- FR80: 可选欢迎教程

**Epic 3: 注册用户音频生成增强**
- FR9: 注册用户完整功能访问
- FR22: 多个文本条目顺序生成
- FR23: 顺序生成进度指示
- FR24: 错误处理（增强）
- FR25: 验证（增强）

**Epic 4: 音频资产管理**
- FR26: 查看音频文件列表
- FR27: 查看音频文件元数据
- FR28: 重新下载音频文件
- FR29: 删除音频文件
- FR30: 重命名/编辑音频文件标题
- FR31: 持久存储音频文件
- FR33: 跟踪生成历史和元数据

**Epic 5: 分组管理**
- FR34: 创建命名分组
- FR35: 生成期间分配到分组
- FR36: 生成后分配到分组
- FR37: 查看按分组组织的音频
- FR38: 重命名分组
- FR39: 删除空分组
- FR40: 查看音频文件所属分组
- FR41: 分组间移动音频文件
- FR42: 从分组移除音频文件
- FR87: 直观的分组创建交互流程

**Epic 6: 模板管理**
- FR43: 保存参数配置为模板
- FR44: 为模板命名
- FR45: 应用保存的模板
- FR46: 预览模板参数
- FR47: 应用模板后修改参数
- FR48: 查看所有保存的模板列表
- FR49: 删除保存的模板
- FR50: 查看模板将使用的参数

**Epic 7: 搜索、过滤和发现**
- FR51: 按文本内容搜索（全文搜索）
- FR52: 按生成日期范围过滤
- FR53: 按分组成员资格过滤
- FR54: 按语音特征过滤
- FR55: 搜索结果展示（列表/卡片，可排序）
- FR56: 清除搜索和过滤条件

**Epic 8: 用户仪表板**
- FR81: 用户仪表板（最近活动、音频资源、快速操作）

**Epic 9: 配额和使用管理**
- FR57: 查看当前配额状态
- FR58: 跟踪和显示配额使用情况
- FR59: 强制执行配额限制
- FR60: 验证配额可用性
- FR61: 配额不足/耗尽通知

**横切关注点（在相关 Epic 中实现）：**
- FR82: 清晰的错误消息（Epic 1, 3 中实现）
- FR83: 音频生成过程反馈（Epic 1, 3 中实现）
- FR84: 响应式设计（所有前端 Epic 中实现）
- FR85: 键盘导航支持（所有前端 Epic 中实现）
- FR86: 视觉反馈（所有前端 Epic 中实现）

**Epic 10: 管理面板**
- FR11: 管理员独立管理界面
- FR62: 管理员查看所有用户配额使用
- FR63: 管理员调整用户配额
- FR64: 管理员查看系统范围使用统计
- FR65: 管理员访问独立管理界面
- FR66: 管理员查看所有注册用户列表
- FR67: 管理员搜索和过滤用户
- FR68: 管理员查看详细用户信息
- FR69: 管理员管理用户账户
- FR70: 管理员配置 TTS 提供商设置
- FR71: 管理员管理系统范围配置
- FR72: 管理员查看平台使用分析
- FR73: 管理员监控系统健康指标
- FR74: 管理员调查和解决用户问题
- FR75: 管理员审查音频内容元数据
- FR76: 管理员管理存储使用和清理
- FR77: 系统维护管理员操作审计日志
- FR78: 管理员查看审计日志

**Epic 11: 数据导出和备份**
- FR93: 标准格式导出音频文件和元数据
- FR94: 数据备份功能
- FR95: 从备份恢复数据

**Epic 12: 通知和本地化**
- FR96: 通知用户重要事件
- FR97: 配置通知偏好
- FR98: 支持多种界面语言
- FR99: 选择首选界面语言

**MVP 后功能（第 2 阶段+）：**
- FR100: OAuth 提供商注册（第 2 阶段）
- FR101: 并行批量生成（第 2 阶段）
- FR102: 批量下载（第 2 阶段）
- FR103: 高级分组功能（第 2 阶段）
- FR104: 编辑和分享模板（第 2 阶段）
- FR105: 多 TTS 提供商选择（第 2 阶段）
- FR106: 高级搜索（第 2 阶段）
- FR107: 订阅层级和定价（第 2 阶段+）
- FR108: 开发者 API 访问（第 3 阶段）
- FR109: 团队协作功能（第 3 阶段）
- FR110: 内容审核工作流（第 2 阶段+）
- FR111: 实时进度更新（SSE/WebSocket）（第 2 阶段）

## Epic List

### Epic 0: 技术准备阶段 - 项目初始化和基础设施

建立可运行的基础平台，包括项目设置、数据库初始化、TTS 集成基础架构和核心基础设施组件。

**FRs covered:** FR88, FR89, FR90, FR91, FR92

**说明：** 这是技术准备阶段，为所有后续用户价值 Epic 提供稳定的技术基础。不占用用户价值 Epic 编号。

**实现说明：**
- 使用 Vercel Next.js Supabase Starter 初始化项目
- 设置 Supabase 数据库和迁移
- 实现 TTS 提供商抽象层（适配器模式）
- 配置 Cloudflare Workers 部署
- 设置基础 API 路由结构
- 实现统一错误处理和响应格式
- 配置环境变量和安全设置

### Epic 1: 访客音频生成体验

访客无需注册即可完成核心音频生成工作流，包括文本输入、参数选择、生成、预览和下载。

**FRs covered:** FR1, FR2, FR7, FR8, FR13, FR14, FR15, FR16, FR17, FR18, FR19, FR20, FR21, FR24, FR25, FR32

**用户价值：** 用户可以立即体验核心功能，无需注册障碍

**实现说明：**
- 实现访客模式（使用 `anon` 角色）
- 创建音频生成界面（文本输入、参数选择）
- 集成 TTS 提供商 API
- 实现音频预览/播放功能
- 实现单文件下载
- 实施访客体验限制（文本长度、每日生成数、语音选择）
- 显示注册提示和转化引导
- 实现错误处理和验证（FR82, FR83）
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 2: 用户认证和账户管理

用户可以注册、登录、管理账户，包括密码重置和会话管理。新用户将获得 onboarding 指导。

**FRs covered:** FR3, FR4, FR6, FR7, FR10, FR79, FR80

**用户价值：** 用户可以创建账户并安全访问系统，新用户获得引导支持

**实现说明：**
- 实现邮箱/密码注册
- 实现用户登录和会话管理
- 实现用户退出功能
- 实现密码重置流程
- 配置会话状态维护（24 小时不活动或最长 7 天）
- 实现中间件路由保护
- 实现新用户首次设置指导（onboarding）
- 实现可选欢迎教程
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 3: 注册用户音频生成增强

注册用户可以享受增强的音频生成功能，包括批量生成和进度跟踪。

**FRs covered:** FR9, FR22, FR23, FR24, FR25

**用户价值：** 注册用户可以高效生成多个音频文件，并跟踪生成进度

**实现说明：**
- 实现多个文本条目的顺序生成
- 实现每个文件的进度指示（轮询机制，每 2 秒更新）
- 增强错误处理和用户反馈（FR82, FR83）
- 实现配额验证和限制
- 架构支持未来 SSE 升级
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 4: 音频资产管理

注册用户可以查看、管理、组织和维护他们生成的所有音频文件。

**FRs covered:** FR26, FR27, FR28, FR29, FR30, FR31, FR33

**用户价值：** 用户可以轻松访问、管理和组织他们的音频资产

**实现说明：**
- 实现音频文件列表视图
- 显示音频文件元数据（日期、文本、参数、时长）
- 实现重新下载功能
- 实现删除功能（带确认提示）
- 实现重命名/编辑标题功能
- 实现持久存储（Supabase Storage）
- 跟踪生成历史和元数据
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 5: 分组管理

用户可以创建和管理分组来组织音频文件，提高资产管理效率。

**FRs covered:** FR34, FR35, FR36, FR37, FR38, FR39, FR40, FR41, FR42, FR87

**用户价值：** 用户可以高效组织音频资产，通过分组进行逻辑分类

**实现说明：**
- 实现分组创建、重命名、删除
- 实现生成期间和生成后的分组分配
- 实现分组间移动音频文件
- 实现从分组移除音频文件
- 实现直观的分组创建交互流程（模态对话框、内联编辑）
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 6: 模板管理

用户可以保存和重用配置模板，提高音频生成效率。

**FRs covered:** FR43, FR44, FR45, FR46, FR47, FR48, FR49, FR50

**用户价值：** 用户可以重用常用配置，减少重复设置时间

**实现说明：**
- 实现模板保存、应用、预览、删除
- 实现模板参数修改
- 实现模板列表查看
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 7: 搜索、过滤和发现

用户可以快速找到特定的音频文件，通过多种搜索和过滤条件。

**FRs covered:** FR51, FR52, FR53, FR54, FR55, FR56

**用户价值：** 用户可以快速定位和管理大量音频文件

**实现说明：**
- 实现全文搜索（按文本内容）
- 实现日期范围过滤
- 实现分组成员资格过滤
- 实现语音特征过滤
- 实现搜索结果展示（列表/卡片，可排序）
- 实现清除搜索和过滤条件
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 8: 用户仪表板

用户可以访问仪表板查看概览和快速操作，快速了解系统状态。

**FRs covered:** FR81

**用户价值：** 用户可以快速了解系统状态并高效完成任务

**实现说明：**
- 实现用户仪表板（最近活动、音频资源、快速操作）
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 9: 配额和使用管理

用户可以查看和管理他们的配额使用情况，了解使用统计。

**FRs covered:** FR57, FR58, FR59, FR60, FR61

**用户价值：** 用户可以透明地了解配额状态并管理使用

**实现说明：**
- 实现配额状态显示（剩余字符数、使用统计、到期日期）
- 实现配额使用跟踪和显示
- 实现配额限制强制执行
- 实现配额可用性验证
- 实现配额不足/耗尽通知
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 10: 管理面板

管理员可以管理系统、用户、配置和监控，确保平台稳定运行。

**FRs covered:** FR11, FR62, FR63, FR64, FR65, FR66, FR67, FR68, FR69, FR70, FR71, FR72, FR73, FR74, FR75, FR76, FR77, FR78

**用户价值：** 管理员可以全面管理系统运营和用户支持

**实现说明：**
- 实现独立管理界面
- 实现用户管理（查看、搜索、过滤、详情、激活/停用）
- 实现配额管理（查看、调整）
- 实现系统配置（TTS 提供商设置、系统参数）
- 实现使用分析和报告
- 实现系统健康监控
- 实现问题调查和解决工具
- 实现内容审核功能
- 实现存储管理
- 实现审计日志
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 11: 数据导出和备份

用户可以导出和备份他们的数据，确保数据安全。

**FRs covered:** FR93, FR94, FR95

**用户价值：** 用户可以导出数据用于其他用途，并备份重要内容

**实现说明：**
- 实现标准格式导出（ZIP 归档音频文件，JSON/CSV 元数据）
- 实现数据备份功能
- 实现从备份恢复数据
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

### Epic 12: 通知和本地化

用户可以接收重要事件通知，并选择他们偏好的界面语言。

**FRs covered:** FR96, FR97, FR98, FR99

**用户价值：** 用户可以及时了解重要信息，并使用他们熟悉的语言

**实现说明：**
- 实现事件通知（配额不足/耗尽、生成完成、系统维护）
- 实现通知偏好配置（电子邮件、应用内通知）
- 实现多语言界面支持
- 实现界面语言选择
- 实现响应式设计（FR84）
- 实现键盘导航支持（FR85）
- 实现视觉反馈（FR86）

---

## Epic 0: 技术准备阶段 - 项目初始化和基础设施

建立可运行的基础平台，包括项目设置、数据库初始化、TTS 集成基础架构和核心基础设施组件。

### Story 0.1: 项目初始化和基础配置

As a developer,
I want to initialize the AudioFactory project with the Vercel Next.js Supabase Starter template,
So that I have a solid foundation with authentication and database integration already configured.

**Acceptance Criteria:**

**Given** I have Node.js and npm installed
**When** I run the project initialization command
**Then** The project is created with Next.js 15, TypeScript, and Supabase integration
**And** The project structure follows the App Router pattern
**And** Environment variable templates are created (.env.example)
**And** Basic configuration files are in place (package.json, tsconfig.json, next.config.mjs)

**Given** The project is initialized
**When** I install dependencies
**Then** All required packages are installed (Next.js, Supabase, React, TypeScript)
**And** Development dependencies are configured (ESLint, Prettier if applicable)

**Given** The project structure is ready
**When** I review the starter template
**Then** Supabase authentication setup is present
**And** Cookie-based authentication configuration exists
**And** Basic middleware structure is available

### Story 0.2: 数据库初始化和迁移设置

As a developer,
I want to set up Supabase database with migration system,
So that I can version control database schema changes and manage database evolution.

**Acceptance Criteria:**

**Given** I have a Supabase project created
**When** I initialize Supabase CLI locally
**Then** Supabase configuration files are created (supabase/config.toml)
**And** Local development environment can be started

**Given** Supabase CLI is configured
**When** I create the first migration
**Then** Migration file is created in supabase/migrations/
**And** Migration follows naming convention (timestamp_description.sql)
**And** Migration can be applied to local database

**Given** Migration system is set up
**When** I run database migrations
**Then** Migrations are applied in order
**And** Migration history is tracked
**And** Rollback capability exists

**Given** Database is initialized
**When** I set up Row Level Security (RLS)
**Then** RLS policies can be defined in migrations
**And** `anon` role is configured for guest access
**And** `authenticated` role is configured for registered users

### Story 0.3: TTS 提供商抽象层实现

As a developer,
I want to implement a TTS provider abstraction layer using adapter pattern,
So that I can support multiple TTS providers and switch between them without major code changes.

**Acceptance Criteria:**

**Given** The project structure is ready
**When** I create the TTS provider interface
**Then** Interface defines common methods (generate, validate, getVoices)
**And** Interface is type-safe with TypeScript
**And** Interface supports error handling

**Given** TTS provider interface exists
**When** I implement the first TTS provider adapter (Azure/Google/Baidu/iFlytek)
**Then** Adapter implements the interface completely
**And** Adapter handles API authentication
**And** Adapter includes timeout handling (max 30 seconds)
**And** Adapter includes retry logic (max 3 retries, exponential backoff)

**Given** TTS provider adapter is implemented
**When** I create the provider factory/registry
**Then** Factory can instantiate providers by name
**And** Factory supports configuration via environment variables
**And** Factory handles provider selection logic

**Given** TTS abstraction layer is complete
**When** I test the implementation
**Then** Provider can be switched via configuration
**And** All providers follow the same interface contract
**And** Error handling is consistent across providers

### Story 0.4: 核心 API 基础设施

As a developer,
I want to set up core API infrastructure with unified error handling and response formats,
So that all API routes follow consistent patterns and provide good developer experience.

**Acceptance Criteria:**

**Given** Next.js App Router is configured
**When** I create the API route structure
**Then** Routes are organized by feature modules (e.g., /api/audio/, /api/auth/)
**And** Route handlers follow RESTful conventions
**And** TypeScript types are defined for requests and responses

**Given** API route structure exists
**When** I implement unified response utilities
**Then** Success response format is standardized: `{ status: 'success', data: {...}, message?: string }`
**And** Error response format is standardized: `{ status: 'error', error: { code: string, message: string }, details?: any }`
**And** HTTP status codes are used correctly (200, 400, 401, 403, 404, 500)

**Given** Response utilities exist
**When** I implement error handling middleware
**Then** Errors are caught and formatted consistently
**And** Error logging is implemented (structured logging with request ID, user ID, timestamp)
**And** Client errors (400-499) provide actionable messages
**And** Server errors (500-599) log details but don't expose internals

**Given** Error handling is implemented
**When** I create input validation utilities
**Then** Zod schemas are used for request validation
**And** Validation errors are returned in standardized format
**And** Type-safe validation is enforced

### Story 0.5: Cloudflare 部署配置

As a developer,
I want to configure Cloudflare Workers deployment with OpenNext adapter,
So that the Next.js application can be deployed to Cloudflare's edge network.

**Acceptance Criteria:**

**Given** Next.js project is set up
**When** I install OpenNext Cloudflare adapter
**Then** @opennextjs/cloudflare package is installed
**And** Next.js config is updated to use Cloudflare adapter
**And** Build output is configured for Cloudflare compatibility

**Given** OpenNext adapter is installed
**When** I create wrangler.toml configuration
**Then** Cloudflare Workers configuration is defined
**And** Environment variables are configured
**And** Build command is set up (npm run build)

**Given** Wrangler configuration exists
**When** I set up environment variables
**Then** Production and staging environments are configured
**And** Secrets are managed securely
**And** Environment-specific settings are externalized

**Given** Deployment configuration is complete
**When** I test the build process
**Then** Build succeeds with Cloudflare adapter
**And** Output is generated in .vercel/output/ directory
**And** Wrangler can deploy the application

**Given** Deployment is configured
**When** I set up CI/CD integration
**Then** GitHub Actions workflow is created (if using GitHub)
**And** Automated deployment on push to main branch
**And** Environment variables are configured in CI/CD system

### Story 0.6: 设计系统和共享组件

As a developer,
I want to establish a design system with shared components for consistent UI implementation,
So that all features implement responsive design, keyboard navigation, and visual feedback consistently.

**Acceptance Criteria:**

**Given** Project structure is ready
**When** I set up the design system
**Then** Base UI components are created (buttons, inputs, cards, modals)
**And** Components use Tailwind CSS and shadcn/ui patterns
**And** Components are organized in `components/ui/` directory

**Given** Base components exist
**When** I implement responsive design components
**Then** Components adapt to desktop, tablet, and mobile breakpoints (FR84, NFR-B2)
**And** Breakpoints are defined: desktop (1920px, 1440px, 1280px), tablet (768px, 1024px), mobile (375px, 414px)
**And** Components are tested across all breakpoints

**Given** Components are created
**When** I implement accessibility features
**Then** All interactive elements support keyboard navigation (FR85, NFR-A2)
**And** ARIA labels are properly implemented (NFR-A3)
**And** Focus indicators are visible (NFR-A8)
**And** Color contrast meets WCAG 2.1 Level AA standards (NFR-A4)

**Given** Accessibility is implemented
**When** I add visual feedback patterns
**Then** Loading states are consistent across components (FR86)
**And** Success indicators follow the same pattern (FR86)
**And** Error states are visually consistent (FR82)
**And** All feedback is accessible (screen reader announcements, NFR-A3)

**Given** Design system is complete
**When** I document the system
**Then** Component usage guidelines are documented
**And** Design tokens are defined (colors, spacing, typography)
**And** Examples are provided for common patterns
**And** All future Stories can reference these shared components

---

## Epic 1: 访客音频生成体验

访客无需注册即可完成核心音频生成工作流，包括文本输入、参数选择、生成、预览和下载。

### Story 1.1: 访客音频生成界面

As a visitor,
I want to access the audio generation interface without registration,
So that I can immediately try the core functionality.

**Acceptance Criteria:**

**Given** I am a visitor (not logged in)
**When** I navigate to the homepage
**Then** I can see the audio generation interface
**And** No login is required to access the interface
**And** The interface displays text input, language selection, voice selection, and style options

**Given** I am on the audio generation page
**When** I view the interface
**Then** All form fields are accessible and functional
**And** The interface is responsive (desktop, tablet, mobile)
**And** Keyboard navigation is supported (FR85)

**Given** I am a visitor
**When** I try to access the generation interface
**Then** I can use the `anon` role to access the page
**And** Guest experience limits are displayed (text length, daily generation count, voice selection)

### Story 1.2: 文本输入和验证

As a visitor,
I want to input text for audio generation,
So that I can specify what audio should be generated.

**Acceptance Criteria:**

**Given** I am on the audio generation page
**When** I enter text (1-10 characters for embedded device use case, FR13)
**Then** Text input field is accessible and functional
**And** Text length limit is enforced for guests (FR7)
**And** Text input is validated in real-time (FR25)
**And** Validation errors are displayed clearly (FR82, NFR-U2)

**Given** Text is entered
**When** I review my input
**Then** Text is displayed correctly
**And** I can edit the text before generating
**And** Text length is shown (current/max characters)

**Given** Invalid text is entered
**When** Validation fails
**Then** Clear error message is displayed (FR82)
**And** Error message explains what needs to be corrected
**And** I can correct the input immediately

### Story 1.3: 语言和语音选择

As a visitor,
I want to select language and voice characteristics,
So that I can configure how the audio will sound.

**Acceptance Criteria:**

**Given** Text is entered
**When** I select language
**Then** Available languages are displayed in a dropdown or selector (FR14)
**And** Language selection is limited for guests (FR7)
**And** Selected language is stored in form state
**And** Language selection is accessible via keyboard (FR85, NFR-A2)

**Given** Language is selected
**When** I select voice characteristics
**Then** Available voices for the selected language are displayed (FR15)
**And** Voice selection is limited for guests (FR7)
**And** Selected voice is stored in form state
**And** Voice preview or description is available (if supported)

**Given** Language or voice selection changes
**When** I modify selections
**Then** Form state updates immediately
**And** Previous selections are preserved for other parameters
**And** Visual feedback confirms selection (FR86)

### Story 1.4: 风格和速度参数选择

As a visitor,
I want to select style parameters and adjust speech rate,
So that I can fine-tune the audio output.

**Acceptance Criteria:**

**Given** Language and voice are selected
**When** I select style parameters (if supported by TTS provider)
**Then** Available style options are displayed (FR16)
**And** Style options are relevant to selected voice/language
**And** Selected style is stored in form state
**And** Style selection is optional (if not supported by provider)

**Given** Style is selected (or skipped)
**When** I adjust speech rate/speed
**Then** Rate slider or input is available (FR17)
**And** Rate value is validated (within acceptable range, e.g., 0.5x to 2.0x)
**And** Selected rate is stored in form state
**And** Rate control is accessible via keyboard (FR85)

**Given** All parameters are selected
**When** I review my selections
**Then** All selected parameters are displayed in a summary view
**And** I can modify any parameter before generating
**And** Form validation passes (FR25)
**And** Generate button is enabled when all required fields are valid

### Story 1.5: 音频生成 API 集成

As a visitor,
I want to generate audio from my text and parameters,
So that I can create audio files using TTS technology.

**Acceptance Criteria:**

**Given** I have entered text and selected parameters
**When** I click the generate button
**Then** A request is sent to /api/audio/generate endpoint
**And** Request includes text, language, voice, style, and rate parameters
**And** Request is validated on the server (FR25)

**Given** A valid generation request is received
**When** The API processes the request
**Then** TTS provider is called using the abstraction layer (FR19)
**And** Guest quota/limits are checked (FR7)
**And** Request is rate-limited appropriately (NFR-S8: 10 requests/minute for anonymous users)
**And** Request includes timeout handling (max 30 seconds, NFR-I2)
**And** Retry logic is implemented (max 3 retries, exponential backoff, NFR-R3)

**Given** TTS provider generates audio
**When** Audio file is received
**Then** Audio is stored temporarily (no persistent storage for guests, FR32)
**And** Audio metadata is returned (duration, format, etc.)
**And** Response follows standardized format (FR19)

**Given** Generation fails
**When** An error occurs (TTS API failure, network timeout, quota exhaustion)
**Then** Error is handled gracefully (FR24)
**And** User-friendly error message is displayed (FR82)
**And** Error is logged for monitoring (NFR-M2)

### Story 1.6: 音频预览和播放

As a visitor,
I want to preview the generated audio before downloading,
So that I can verify the quality and content.

**Acceptance Criteria:**

**Given** Audio generation is complete
**When** Audio file is available
**Then** Audio preview player is displayed
**And** Play button is accessible via keyboard (FR85)
**And** Audio controls include play, pause, and volume (FR20)

**Given** Audio preview player is displayed
**When** I click play
**Then** Audio starts playing immediately
**And** Playback progress is shown
**And** Audio quality is clear and matches selected parameters

**Given** Audio is playing
**When** I interact with controls
**Then** Play/pause works correctly
**And** Volume adjustment works
**And** Progress bar updates during playback

**Given** Audio preview is available
**When** I view the player
**Then** Player is responsive (works on mobile, tablet, desktop, FR84)
**And** Player has proper ARIA labels for accessibility (FR85, NFR-A3)
**And** Visual feedback is provided for all interactions (FR86)

### Story 1.7: 音频文件下载

As a visitor,
I want to download the generated audio file,
So that I can use it in my projects.

**Acceptance Criteria:**

**Given** Audio has been generated and previewed
**When** I click the download button
**Then** Download starts immediately (NFR-P4: < 1 second)
**And** File is downloaded with appropriate filename
**And** File format is correct (e.g., MP3, WAV)

**Given** Download is initiated
**When** File is being downloaded
**Then** Download progress is indicated (if applicable)
**And** No errors occur during download
**And** File is complete and playable

**Given** I am a visitor
**When** I download audio
**Then** File is not saved to my account (no persistent storage, FR32)
**And** I can download the file multiple times during the session
**And** File access is temporary (session-based)

### Story 1.8: 访客限制和注册提示

As a visitor,
I want to understand the limitations of guest mode and be encouraged to register,
So that I can make an informed decision about creating an account.

**Acceptance Criteria:**

**Given** I am using the system as a visitor
**When** I view the interface
**Then** Guest limitations are clearly displayed (text length limit, daily generation count, voice selection limit, FR7)
**And** Current usage is shown (e.g., "5 of 10 daily generations used")

**Given** I reach a guest limit
**When** I try to generate more audio
**Then** A clear message explains the limit (FR8)
**And** Registration prompt is displayed
**And** Link to registration page is provided

**Given** I am viewing the generation interface
**When** I see the registration prompt
**Then** Benefits of registration are explained (unlimited generation, full voice catalog, asset management, FR9)
**And** Registration call-to-action is prominent
**And** Registration flow is accessible

**Given** I am a visitor
**When** I try to access features requiring authentication
**Then** Clear registration prompt is displayed (FR8)
**And** I am redirected or shown modal with registration option
**And** My current work is preserved (if possible)


---

## Epic 2: 用户认证和账户管理

用户可以注册、登录、管理账户，包括密码重置和会话管理。新用户将获得 onboarding 指导。

### Story 2.1: 用户注册

As a visitor,
I want to register for an account using email and password,
So that I can access full features and save my audio files.

**Acceptance Criteria:**

**Given** I am on the registration page
**When** I enter my email and password
**Then** Email format is validated
**And** Password meets security requirements (Supabase Auth policy, NFR-S2)
**And** Validation errors are displayed clearly (FR82)

**Given** I submit valid registration information
**When** Registration request is processed
**Then** Account is created in Supabase Auth (`auth.users` table, managed by Supabase)
**And** Extended user profile is created in `user_profiles` table
**And** Database table `user_profiles` includes: id, user_id (FK to auth.users), quota_limit, quota_used, preferences (JSONB), created_at, updated_at
**And** RLS policy ensures user can only access their own profile
**And** Initial quota is set (default value from system configuration)
**And** Success message is displayed

**Given** Registration is successful
**When** I am redirected
**Then** I am logged in automatically
**And** I am redirected to onboarding or dashboard
**And** Session is established (FR10)

**Given** Registration fails (email already exists, weak password)
**When** Error occurs
**Then** Clear error message is displayed (FR82)
**And** I can correct and resubmit
**And** Error is logged for monitoring

### Story 2.2: 用户登录

As a registered user,
I want to log in to my account,
So that I can access my saved audio files and full features.

**Acceptance Criteria:**

**Given** I am on the login page
**When** I enter my email and password
**Then** Credentials are validated
**And** Login form is accessible via keyboard (FR85)
**And** Visual feedback is provided (FR86)

**Given** I submit valid credentials
**When** Login request is processed
**Then** Authentication succeeds via Supabase Auth
**And** Session is established (cookie-based, FR10)
**And** I am redirected to dashboard or previous page

**Given** Login is successful
**When** Session is created
**Then** Session persists for 24 hours of inactivity or max 7 days (NFR-S3)
**And** "Remember me" option extends session duration
**And** User authentication state is available throughout the app

**Given** Login fails (invalid credentials)
**When** Error occurs
**Then** Clear error message is displayed (FR82)
**And** Failed login attempt is logged (NFR-S10)
**And** I can retry login

### Story 2.3: 用户退出

As a logged-in user,
I want to log out of my account,
So that I can secure my session on shared devices.

**Acceptance Criteria:**

**Given** I am logged in
**When** I click the logout button
**Then** Session is terminated
**And** I am redirected to homepage or login page
**And** All session data is cleared

**Given** I have logged out
**When** I try to access protected pages
**Then** I am redirected to login page
**And** Guest mode is available (if applicable)
**And** No authenticated data is accessible

### Story 2.4: 密码重置

As a user,
I want to reset my password if I forget it,
So that I can regain access to my account.

**Acceptance Criteria:**

**Given** I am on the login page
**When** I click "Forgot password"
**Then** Password reset form is displayed
**And** I can enter my email address

**Given** I submit my email for password reset
**When** Request is processed
**Then** Password reset email is sent via Supabase Auth
**And** Reset link is included in email
**And** Success message is displayed

**Given** I receive password reset email
**When** I click the reset link
**Then** I am taken to password reset page
**And** Reset token is validated
**And** I can enter new password

**Given** I submit new password
**When** Reset is processed
**Then** Password is updated
**And** I am redirected to login page
**And** I can log in with new password

### Story 2.5: 会话管理

As a user,
I want my session to persist across page navigations,
So that I don't have to log in repeatedly.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate between pages
**Then** Session state is maintained (FR10)
**And** I remain authenticated
**And** User information is available

**Given** My session is active
**When** I am inactive for 24 hours
**Then** Session expires (NFR-S3)
**And** I am prompted to log in again
**And** My work is preserved (if possible)

**Given** I selected "Remember me" during login
**When** Session would normally expire
**Then** Session is extended to max 7 days (NFR-S3)
**And** I remain logged in
**And** Session refresh happens automatically

**Given** Session management is active
**When** Multiple tabs are open
**Then** Session state is synchronized across tabs
**And** Logout in one tab logs out all tabs
**And** Session refresh updates all tabs

### Story 2.6: 新用户 Onboarding

As a new registered user,
I want to receive guidance during my first setup,
So that I can quickly understand how to use the platform.

**Acceptance Criteria:**

**Given** I have just registered
**When** I am redirected after registration
**Then** Welcome tutorial is offered (FR80)
**And** I can choose to start tutorial or skip it
**And** Tutorial can be accessed later if skipped

**Given** I choose to start onboarding
**When** Tutorial begins
**Then** Step-by-step guidance is provided (FR79)
**And** Key features are introduced (audio generation, groups, templates)
**And** I can navigate through tutorial steps

**Given** I complete onboarding
**When** Tutorial ends
**Then** I am taken to the dashboard
**And** I understand basic platform functionality
**And** Tutorial completion is tracked

**Given** I skip onboarding
**When** I access the platform later
**Then** Tutorial option remains available
**And** I can access it from settings or help menu
**And** No functionality is blocked


---

## Epic 3: 注册用户音频生成增强

注册用户可以享受增强的音频生成功能，包括批量生成和进度跟踪。

### Story 3.1: 共享参数的顺序批量生成

As a registered user,
I want to generate multiple audio files in sequence using shared parameters,
So that I can efficiently create audio for multiple phrases with consistent settings.

**Acceptance Criteria:**

**Given** I am logged in as a registered user
**When** I access the audio generation page
**Then** I can enter multiple text entries in a single interface (FR22)
**And** I can configure shared parameters (language, voice, style, speed) for all entries
**And** I can add or remove text entries dynamically
**And** All text entries will use the same parameters

**Given** I have entered multiple text entries with shared parameters
**When** I start batch generation
**Then** Audio files are generated sequentially (one after another, FR22)
**And** Each generation uses the shared parameters
**And** Generation continues until all entries are processed
**And** Progress is tracked using polling mechanism (updates every 2 seconds, NFR-P6)

**Given** Batch generation is in progress
**When** Each file is being generated
**Then** Progress is tracked for each file (FR23)
**And** Current file number is displayed (e.g., "Generating 3 of 10")
**And** I can see which files have completed
**And** Progress updates via polling (not SSE for MVP)

**Given** All files in batch are generated
**When** Generation completes
**Then** All audio files are available
**And** I can preview or download each file
**And** Success summary is displayed
**And** All files are saved to my account (FR31)

### Story 3.2: 批量生成进度指示

As a registered user,
I want to see progress updates during batch generation,
So that I know how long the process will take.

**Acceptance Criteria:**

**Given** Batch generation is in progress
**When** Files are being generated
**Then** Progress indicator updates via polling mechanism (every 2 seconds, NFR-P6)
**And** Polling queries generation status endpoint (not SSE for MVP)
**And** Overall progress percentage is shown
**And** Current file being processed is highlighted
**And** Architecture supports future SSE upgrade (polling can be replaced)

**Given** Progress is being tracked
**When** I view the progress indicator
**Then** Progress updates via polling (queries status endpoint every 2 seconds, NFR-P6)
**And** Estimated time remaining is displayed (if calculable, FR83)
**And** Completed files count is shown
**And** Remaining files count is shown
**And** Polling mechanism is used (not SSE for MVP, architecture supports SSE upgrade)

**Given** Generation is in progress
**When** I navigate away from the page
**Then** Progress continues in background (if supported)
**And** I can return to see updated progress
**And** Completed files are preserved
**And** Polling resumes when page is revisited

### Story 3.3: 配额验证和限制

As a registered user,
I want my quota to be checked before generation,
So that I don't waste time on requests that will fail.

**Acceptance Criteria:**

**Given** I am a registered user
**When** I initiate audio generation
**Then** My quota is checked before generation starts (FR60)
**And** Quota availability is verified
**And** Generation proceeds only if quota is sufficient

**Given** My quota is insufficient
**When** I try to generate audio
**Then** Generation is blocked (FR59)
**And** Clear message explains quota exhaustion (FR61)
**And** I am directed to quota management or upgrade options

**Given** Quota validation passes
**When** Generation completes
**Then** Quota usage is updated (FR58)
**And** Remaining quota is displayed
**And** Quota tracking is accurate

---

## Epic 4: 音频资产管理

注册用户可以查看、管理、组织和维护他们生成的所有音频文件。

### Story 4.1: 音频文件列表视图

As a registered user,
I want to view all my previously generated audio files,
So that I can access and manage my audio library.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to the audio library page
**Then** All my audio files are displayed in a list (FR26)
**And** Files are queried from `audio_files` table (user_id filter, RLS policy)
**And** Database table `audio_files` includes: id, user_id, title, source_text, language, voice, style, speed, duration, file_path, group_id (FK to groups, nullable), created_at, updated_at
**And** Files are sorted by default (e.g., most recent first, ORDER BY created_at DESC)
**And** List loads within 1.5 seconds for up to 1000 files (NFR-P5)
**And** Pagination strategy: if file count < 100, load all; if >= 100, use pagination (20-50 items per page)
**And** Query uses pagination or cursor-based pagination for performance when needed

**Given** Audio files are displayed
**When** I view the list
**Then** Each file shows metadata: title, generation date, source text, parameters, duration (FR27)
**And** Files are paginated or virtualized for performance
**And** I can see total file count

**Given** I have many audio files
**When** I scroll through the list
**Then** Performance remains smooth
**And** Files load on demand (lazy loading)
**And** No performance degradation occurs

### Story 4.2: 音频文件元数据查看

As a registered user,
I want to view detailed metadata for each audio file,
So that I can understand when and how it was created.

**Acceptance Criteria:**

**Given** I am viewing an audio file in the list
**When** I click to view details
**Then** Full metadata is displayed: generation date, source text, language, voice, style, speed, duration (FR27)
**And** Metadata is clearly formatted
**And** I can see which group the file belongs to (if any)

**Given** Metadata is displayed
**When** I view the information
**Then** All fields are readable and accurate
**And** Dates are formatted in a user-friendly way
**And** Parameters match what was used during generation

### Story 4.3: 音频文件重新下载

As a registered user,
I want to re-download previously generated audio files,
So that I can retrieve files I may have lost locally.

**Acceptance Criteria:**

**Given** I am viewing my audio library
**When** I click download on an audio file
**Then** Download starts immediately (NFR-P4: < 1 second, FR28)
**And** File is downloaded with original or appropriate filename
**And** File is complete and playable

**Given** I download a file
**When** Download completes
**Then** File matches the original generation
**And** No errors occur
**And** Download count or history may be tracked (optional)

### Story 4.4: 音频文件删除

As a registered user,
I want to delete audio files I no longer need,
So that I can manage my storage and keep my library organized.

**Acceptance Criteria:**

**Given** I am viewing an audio file
**When** I click delete
**Then** Confirmation prompt is displayed (FR29)
**And** I can confirm or cancel the deletion
**And** Warning message explains the action is permanent

**Given** I confirm deletion
**When** File is deleted
**Then** File record is removed from `audio_files` table (FR29)
**And** File is removed from Supabase Storage (file_path reference)
**And** File metadata is removed from database (cascade delete if group_id exists, set to null)
**And** RLS policy ensures user can only delete their own files
**And** Success message is displayed

**Given** File is deleted
**When** I view my library
**Then** Deleted file no longer appears
**And** File count is updated
**And** Deletion cannot be undone (unless backup exists)

### Story 4.5: 音频文件重命名

As a registered user,
I want to rename audio files,
So that I can organize them with meaningful names.

**Acceptance Criteria:**

**Given** I am viewing an audio file
**When** I click to rename
**Then** Edit field is displayed with current title
**And** I can enter a new title
**And** Title validation is applied (length, characters)

**Given** I enter a valid new title
**When** I save the rename
**Then** Title is updated in `audio_files` table (UPDATE audio_files SET title = ? WHERE id = ? AND user_id = ?, FR30)
**And** RLS policy ensures user can only update their own files
**And** New title is displayed immediately
**And** Success feedback is provided (FR86)

**Given** I cancel renaming
**When** I click cancel
**Then** Original title is preserved
**And** No changes are saved
**And** I return to normal view

---

## Epic 5: 分组管理

用户可以创建和管理分组来组织音频文件，提高资产管理效率。

### Story 5.1: 创建音频分组

As a registered user,
I want to create named groups to organize my audio files,
So that I can categorize files by project, language, or purpose.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to group management
**Then** I can create a new group (FR34)
**And** Group creation interface is accessible (modal, inline, or dedicated page, FR87)
**And** I can enter a group name

**Given** I enter a group name
**When** I create the group
**Then** Group is created in `groups` table (FR34)
**And** Database table `groups` includes: id, user_id, name, created_at, updated_at
**And** RLS policy ensures user can only create groups for themselves
**And** Group name is validated (unique per user, non-empty, length limits)
**And** Group appears in my groups list
**And** Group is empty initially
**And** Success feedback is provided

**Given** Group creation fails (duplicate name, validation error)
**When** Error occurs
**Then** Clear error message is displayed (FR82)
**And** I can correct and retry
**And** No partial group is created

### Story 5.2: 生成期间分配到分组

As a registered user,
I want to assign audio files to groups during generation,
So that files are organized immediately upon creation.

**Acceptance Criteria:**

**Given** I am generating audio
**When** I configure generation parameters
**Then** I can select a target group (FR35)
**And** Available groups are displayed in a dropdown or selector
**And** If no groups exist, I can create a new group from this interface (requires Story 5.1 to be completed first)
**And** Group selection is optional (can leave as null for ungrouped files)

**Given** I have selected a group for generation (or created a new one)
**When** Audio is generated
**Then** Generated file is automatically assigned to the selected group (FR35)
**And** File's `group_id` field in `audio_files` table is set to selected group's id
**And** File appears in the group immediately
**And** Assignment is confirmed

### Story 5.3: 生成后分配到分组

As a registered user,
I want to assign existing audio files to groups,
So that I can organize files I generated earlier.

**Acceptance Criteria:**

**Given** I am viewing an audio file
**When** I select "Add to group" or similar action
**Then** Group selection interface is displayed (FR36)
**And** I can choose from existing groups
**And** I can create a new group

**Given** I select a group
**When** I confirm the assignment
**Then** File's `group_id` field in `audio_files` table is updated (UPDATE audio_files SET group_id = ? WHERE id = ? AND user_id = ?, FR36)
**And** RLS policy ensures user can only update their own files
**And** File remains in "All Files" view
**And** File appears in the group's file list
**And** Success feedback is provided

**Given** File is already in a group
**When** I assign it to another group
**Then** File can belong to multiple groups (if supported) or be moved
**And** Assignment is updated correctly

### Story 5.4: 查看按分组组织的音频

As a registered user,
I want to view audio files organized by groups,
So that I can quickly find files related to specific projects or categories.

**Acceptance Criteria:**

**Given** I have created groups with files
**When** I navigate to groups view
**Then** All my groups are displayed (FR37)
**And** Each group shows file count
**And** I can expand/collapse groups to view files

**Given** I select a group
**When** I view the group
**Then** All files in that group are displayed (FR37)
**And** Files are listed with metadata
**And** I can see which group each file belongs to (FR40)

**Given** I am viewing a group
**When** I interact with files
**Then** I can perform all file operations (preview, download, delete, rename)
**And** Operations work within the group context
**And** Group membership is preserved

### Story 5.5: 分组管理操作

As a registered user,
I want to manage my groups (rename, delete),
So that I can maintain an organized library structure.

**Acceptance Criteria:**

**Given** I am viewing a group
**When** I choose to rename the group
**Then** Edit field is displayed with current name (FR38)
**And** I can enter a new name
**And** Name validation is applied

**Given** I enter a valid new name
**When** I save the rename
**Then** Group name is updated (FR38)
**And** New name is displayed immediately
**And** All files in the group retain their group assignment

**Given** I am viewing an empty group
**When** I choose to delete the group
**Then** Confirmation prompt is displayed (FR39)
**And** I can confirm or cancel
**And** Warning explains that only empty groups can be deleted

**Given** I confirm deletion of an empty group
**When** Group is deleted
**Then** Group is removed from database (FR39)
**And** Group no longer appears in my groups list
**And** No files are affected (group was empty)

**Given** I try to delete a group with files
**When** Deletion is attempted
**Then** Error message explains group must be empty first (FR39)
**And** I am shown which files are in the group
**And** I can remove files first, then delete group

### Story 5.6: 分组间移动音频文件

As a registered user,
I want to move audio files between groups,
So that I can reorganize my library as projects evolve.

**Acceptance Criteria:**

**Given** I am viewing an audio file in a group
**When** I select "Move to group" or drag-and-drop
**Then** Group selection interface is displayed (FR41)
**And** I can choose destination group
**And** Current group is indicated

**Given** I select a destination group
**When** I confirm the move
**Then** File's `group_id` field in `audio_files` table is updated (UPDATE audio_files SET group_id = ? WHERE id = ? AND user_id = ?, FR41)
**And** RLS policy ensures user can only update their own files
**And** File is removed from source group (group_id changed from source to destination)
**And** File is added to destination group
**And** Move is reflected immediately
**And** Success feedback is provided

**Given** File is moved
**When** I view both groups
**Then** File appears only in destination group
**And** File no longer appears in source group
**And** File count is updated for both groups

### Story 5.7: 从分组移除音频文件

As a registered user,
I want to remove files from groups without deleting them,
So that I can ungroup files while keeping them in my library.

**Acceptance Criteria:**

**Given** I am viewing an audio file in a group
**When** I select "Remove from group"
**Then** Confirmation is requested (FR42)
**And** I understand file will remain in library but not in group

**Given** I confirm removal
**When** File is removed from group
**Then** File's `group_id` field in `audio_files` table is set to NULL (UPDATE audio_files SET group_id = NULL WHERE id = ? AND user_id = ?, FR42)
**And** RLS policy ensures user can only update their own files
**And** File is removed from group membership (FR42)
**And** File remains in "All Files" view
**And** File is not deleted
**And** Group file count is updated

**Given** File is removed from group
**When** I view the file
**Then** File shows as "Ungrouped" or similar
**And** I can assign it to another group later
**And** File operations still work normally


---

## Epic 6: 模板管理

用户可以保存和重用配置模板，提高音频生成效率。

### Story 6.1: 保存参数配置为模板

As a registered user,
I want to save my current parameter configuration as a reusable template,
So that I can quickly apply the same settings for future generations.

**Acceptance Criteria:**

**Given** I have configured audio generation parameters (language, voice, style, speed)
**When** I choose to save as template
**Then** Template creation interface is displayed (FR43)
**And** I can enter a template name (FR44)
**And** Current parameters are shown for review

**Given** I enter a template name
**When** I save the template
**Then** Template is saved to `templates` table (FR43)
**And** Database table `templates` includes: id, user_id, name, language, voice, style, speed, created_at, updated_at
**And** RLS policy ensures user can only access their own templates
**And** Template name is validated (unique per user, non-empty, length limits)
**And** All parameters (language, voice, style, speed) are stored
**And** Template appears in my templates list (FR48)
**And** Success feedback is provided

**Given** Template save fails (duplicate name, validation error)
**When** Error occurs
**Then** Clear error message is displayed (FR82)
**And** I can correct and retry
**And** No partial template is created

### Story 6.2: 应用保存的模板

As a registered user,
I want to apply a saved template to new audio generation,
So that I can quickly use my preferred settings.

**Acceptance Criteria:**

**Given** I have saved templates
**When** I access the audio generation page
**Then** I can view my saved templates list (FR48)
**And** Templates are displayed with names and parameter previews
**And** I can select a template to apply

**Given** I select a template
**When** I apply it
**Then** All template parameters are loaded into the generation form (FR45)
**And** Parameters are displayed clearly (FR50)
**And** I can see which parameters will be used

**Given** Template is applied
**When** I view the form
**Then** All fields are populated with template values
**And** I can modify parameters before generating (FR47)
**And** Changes don't affect the saved template

### Story 6.3: 模板参数预览

As a registered user,
I want to preview template parameters before applying,
So that I can confirm the settings are correct.

**Acceptance Criteria:**

**Given** I am viewing my templates list
**When** I hover or click on a template
**Then** Template parameters are displayed (FR46)
**And** Parameters include: language, voice, style, speed
**And** Preview is clear and readable

**Given** Template preview is displayed
**When** I review the parameters
**Then** I can see all settings that will be applied
**And** I can decide whether to apply or choose another template
**And** Preview doesn't modify the generation form until I apply

### Story 6.4: 模板管理操作

As a registered user,
I want to manage my saved templates (view, delete),
So that I can maintain a useful collection of templates.

**Acceptance Criteria:**

**Given** I have saved templates
**When** I navigate to templates management
**Then** All my templates are listed (FR48)
**And** Each template shows name and key parameters
**And** I can see template count

**Given** I am viewing a template
**When** I choose to delete it
**Then** Confirmation prompt is displayed (FR49)
**And** I can confirm or cancel
**And** Warning explains deletion is permanent

**Given** I confirm template deletion
**When** Template is deleted
**Then** Template is removed from database (FR49)
**And** Template no longer appears in my templates list
**And** Deletion doesn't affect previously generated audio files

---

## Epic 7: 搜索、过滤和发现

用户可以快速找到特定的音频文件，通过多种搜索和过滤条件。

### Story 7.1: 全文搜索音频文件

As a registered user,
I want to search audio files by text content,
So that I can quickly find files containing specific phrases.

**Acceptance Criteria:**

**Given** I am viewing my audio library
**When** I enter text in the search field
**Then** Full-text search is performed on source text (FR51)
**And** Search results update as I type (debounced)
**And** Results are displayed within 1 second (NFR-P3)

**Given** Search is performed
**When** Results are returned
**Then** Matching files are displayed (FR55)
**And** Search terms are highlighted in results
**And** Result count is shown

**Given** No results are found
**When** Search completes
**Then** "No results" message is displayed
**And** I can modify search terms
**And** I can clear search to view all files

### Story 7.2: 按日期范围过滤

As a registered user,
I want to filter audio files by generation date range,
So that I can find files created during specific time periods.

**Acceptance Criteria:**

**Given** I am viewing my audio library
**When** I select date range filter
**Then** Date picker or range selector is displayed (FR52)
**And** I can select start and end dates
**And** Date validation is applied

**Given** I select a date range
**When** Filter is applied
**Then** Only files within the date range are displayed (FR52)
**And** Results update immediately
**And** Filter is clearly indicated in the UI

**Given** Date filter is active
**When** I clear the filter
**Then** All files are displayed again (FR56)
**And** Filter state is reset
**And** No date restrictions remain

### Story 7.3: 按分组和语音特征过滤

As a registered user,
I want to filter audio files by group membership and voice characteristics,
So that I can find files with specific attributes.

**Acceptance Criteria:**

**Given** I am viewing my audio library
**When** I select group filter
**Then** Available groups are displayed (FR53)
**And** I can select one or multiple groups
**And** Filter can be combined with other filters

**Given** I select a group filter
**When** Filter is applied
**Then** Only files in selected groups are displayed (FR53)
**And** Results update immediately
**And** Group filter is clearly indicated

**Given** I am viewing filters
**When** I select voice characteristic filter
**Then** Available voices are displayed (FR54)
**And** I can select specific voices
**And** Filter can be combined with other filters

**Given** I select voice filter
**When** Filter is applied
**Then** Only files with selected voices are displayed (FR54)
**And** Results update immediately
**And** Voice filter is clearly indicated

### Story 7.4: 搜索结果展示和排序

As a registered user,
I want to view search results in a clear format with sorting options,
So that I can efficiently review and select files.

**Acceptance Criteria:**

**Given** Search or filter results are returned
**When** Results are displayed
**Then** Files are shown in list or card format (FR55)
**And** Results are sortable (by date, name, duration, etc., FR55)
**And** Sort options are accessible

**Given** I select a sort option
**When** Results are sorted
**Then** Files are reordered according to sort criteria
**And** Sort direction can be toggled (ascending/descending)
**And** Sort preference is maintained during session

**Given** Multiple filters are active
**When** I view results
**Then** All active filters are clearly indicated
**And** I can see how many results match all criteria
**And** I can remove individual filters

### Story 7.5: 清除搜索和过滤条件

As a registered user,
I want to clear all search and filter conditions,
So that I can return to viewing all my files.

**Acceptance Criteria:**

**Given** I have active search or filter conditions
**When** I click "Clear" or "Reset"
**Then** All search terms are cleared (FR56)
**And** All filters are reset
**And** All files are displayed again

**Given** Filters are cleared
**When** I view the library
**Then** Default view is restored
**And** No search or filter state remains
**And** I can start new searches or filters

---

## Epic 8: 用户仪表板

用户可以访问仪表板查看概览和快速操作，快速了解系统状态。

### Story 8.1: 仪表板布局和最近活动

As a registered user,
I want to view a dashboard with my recent activity,
So that I can quickly see what I've been working on.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to the dashboard
**Then** Dashboard displays recent audio generations (FR81)
**And** Dashboard shows recent groups (FR81)
**And** Dashboard shows recent templates (FR81)
**And** Recent items are limited to a reasonable number (e.g., 5-10 most recent)
**And** Each recent item shows key information (title, date, etc.)

**Given** Dashboard is displayed
**When** I view the information
**Then** All sections load within 1.5 seconds (NFR-P5)
**And** Information is accurate and up-to-date
**And** Dashboard is responsive (desktop, tablet, mobile, FR84)
**And** Layout uses design system components

**Given** Recent activity is displayed
**When** I click on a recent item
**Then** I am navigated to the detailed view
**And** Navigation is smooth and intuitive
**And** Visual feedback is provided (FR86)

### Story 8.2: 配额状态显示

As a registered user,
I want to view my quota status on the dashboard,
So that I can quickly see how much I can still generate.

**Acceptance Criteria:**

**Given** I am on the dashboard
**When** I view quota status section
**Then** Quota status is displayed prominently (FR81)
**And** Remaining quota is shown (FR57)
**And** Usage percentage or progress bar is displayed
**And** Quota information loads within 1.5 seconds (NFR-P5)

**Given** Quota status is displayed
**When** I view the details
**Then** Information is clear and understandable
**And** Quota is updated in real-time after generations (FR58)
**And** Visual indicators show quota level (low, medium, high)

**Given** Quota is low or exhausted
**When** I view quota status
**Then** Warning or alert is displayed (FR61)
**And** I can click to view detailed quota information
**And** Options to manage quota are accessible

### Story 8.3: 快速操作和资源概览

As a registered user,
I want to see quick action buttons and resource overview on the dashboard,
So that I can efficiently access key features and understand my account status.

**Acceptance Criteria:**

**Given** I am on the dashboard
**When** I view the dashboard
**Then** Total file count is displayed (FR81)
**And** Quick action buttons are provided (FR81)
**And** Quick actions include: Generate Audio, View Library, Create Group, etc.
**And** All information loads within 1.5 seconds (NFR-P5)

**Given** Quick action buttons are displayed
**When** I click a quick action
**Then** I am navigated to the corresponding feature
**And** Navigation is immediate
**And** Visual feedback confirms the action (FR86)

**Given** Resource overview is displayed
**When** I view the information
**Then** Total file count is accurate
**And** Information is updated in real-time
**And** I can click to view detailed resource information

---

## Epic 9: 配额和使用管理

用户可以查看和管理他们的配额使用情况，了解使用统计。

### Story 9.1: 配额状态显示

As a registered user,
I want to view my current quota status,
So that I know how much I can still generate.

**Acceptance Criteria:**

**Given** I am logged in
**When** I view my quota information
**Then** Remaining characters or generations are displayed (FR57)
**And** Usage statistics are shown (FR57)
**And** Quota expiration date is displayed (if applicable, FR57)
**And** Usage percentage or progress bar is shown

**Given** Quota information is displayed
**When** I view the details
**Then** Information is clear and understandable
**And** Quota is updated in real-time after generations (FR58)
**And** Historical usage data is available (if applicable)

### Story 9.2: 配额限制强制执行

As a registered user,
I want my quota limits to be enforced during generation,
So that I don't exceed my allocated usage.

**Acceptance Criteria:**

**Given** I am generating audio
**When** Generation request is made
**Then** Quota is checked before generation (queries `user_profiles.quota_used` and `quota_limit`, FR60)
**And** Generation proceeds only if quota is sufficient
**And** Quota is decremented upon successful generation (UPDATE user_profiles SET quota_used = quota_used + ? WHERE user_id = ?, FR59)
**And** Quota update is atomic (transaction ensures consistency, NFR-DC1)

**Given** My quota is insufficient
**When** I try to generate audio
**Then** Generation is blocked (FR59)
**And** Clear message explains quota exhaustion (FR61)
**And** I am informed of my current quota status

**Given** Quota limit is reached
**When** I attempt generation
**Then** Error message is displayed (FR61)
**And** I am directed to quota management or upgrade options
**And** No partial generation occurs

### Story 9.3: 配额使用通知

As a registered user,
I want to be notified when my quota is low or exhausted,
So that I can take action before running out.

**Acceptance Criteria:**

**Given** My quota is running low (e.g., < 20% remaining)
**When** Quota threshold is reached
**Then** Notification is displayed (FR61)
**And** Notification explains current quota status
**And** Notification provides options to manage quota

**Given** My quota is exhausted
**When** I try to generate audio
**Then** Quota exhaustion notification is displayed (FR61)
**And** Message is clear and actionable
**And** Options to upgrade or request quota increase are provided

**Given** Quota notifications are active
**When** I receive notifications
**Then** Notifications are non-intrusive but visible
**And** I can dismiss notifications
**And** Notification preferences can be configured (if applicable)


---

## Epic 10: 管理面板

管理员可以管理系统、用户、配置和监控，确保平台稳定运行。

### Story 10.1: 管理员认证和访问控制

As an administrator,
I want to access a dedicated admin interface with elevated permissions,
So that I can manage the platform without interfering with user experience.

**Acceptance Criteria:**

**Given** I am an administrator
**When** I log in
**Then** I have access to the admin interface (FR11, FR65)
**And** Admin role is identified via Supabase user metadata (`auth.users.raw_user_meta_data.role = 'admin'` or `raw_app_meta_data.role = 'admin'`)
**And** Admin interface is separate from user interface
**And** Admin permissions are verified via middleware (checks user metadata for admin role)
**And** First admin can be set via initialization script or management command

**Given** I access admin interface
**When** I navigate admin pages
**Then** All admin features are accessible
**And** User-facing features remain available if needed
**And** Admin actions are logged (FR77)

**Given** Non-admin user tries to access admin interface
**When** Access is attempted
**Then** Access is denied
**And** User is redirected to appropriate page
**And** Unauthorized access attempt is logged (NFR-S10)

### Story 10.2: 用户管理

As an administrator,
I want to view and manage all registered users,
So that I can support users and manage accounts.

**Acceptance Criteria:**

**Given** I am in the admin interface
**When** I navigate to user management
**Then** All registered users are listed (FR66)
**And** Users are displayed with key information (email, registration date, status)
**And** List is paginated for performance

**Given** I am viewing users
**When** I search or filter users
**Then** I can search by email, name, or other criteria (FR67)
**And** I can filter by registration date, status, or other conditions (FR67)
**And** Results update immediately

**Given** I select a user
**When** I view user details
**Then** Detailed user information is displayed (FR68)
**And** Account details are shown (email, registration date, last login)
**And** Generation history is accessible (FR68)
**And** Usage statistics are displayed (FR68)

**Given** I am viewing a user
**When** I manage the account
**Then** I can activate or deactivate the account (FR69)
**And** I can modify user permissions (FR69)
**And** Changes are logged in audit log (FR77)

### Story 10.3: 配额管理

As an administrator,
I want to view and adjust user quotas,
So that I can support different user needs and business models.

**Acceptance Criteria:**

**Given** I am in admin interface
**When** I navigate to quota management
**Then** I can view all users' quota usage (FR62)
**And** Quota information is displayed clearly
**And** Usage statistics are available

**Given** I am viewing a user's quota
**When** I adjust the quota
**Then** I can increase or decrease quota allocation (FR63)
**And** Changes are saved immediately
**And** User is notified of quota changes (if applicable)
**And** Changes are logged in audit log (FR77)

**Given** I view system-wide quota usage
**When** I analyze the data
**Then** System-wide usage statistics are displayed (FR64)
**And** Analytics and reports are available (FR64)
**And** Trends and patterns are visible

### Story 10.4: 系统配置管理

As an administrator,
I want to configure TTS provider settings and system parameters,
So that I can manage platform operations and integrations.

**Acceptance Criteria:**

**Given** I am in admin interface
**When** I navigate to system configuration
**Then** I can configure TTS provider settings (FR70)
**And** API keys can be managed securely (NFR-S7)
**And** Default parameters can be set (FR70)

**Given** I configure TTS providers
**When** Settings are saved
**Then** Configuration is validated
**And** Changes take effect (with restart if needed)
**And** Configuration changes are logged (FR77)

**Given** I manage system parameters
**When** I update settings
**Then** System-wide configuration parameters can be modified (FR71)
**And** Changes are applied correctly
**And** Configuration is version-controlled

### Story 10.5: 平台监控和分析

As an administrator,
I want to monitor platform health and view usage analytics,
So that I can ensure system stability and understand usage patterns.

**Acceptance Criteria:**

**Given** I am in admin interface
**When** I view platform analytics
**Then** Platform usage analysis is displayed (FR72)
**And** Reports show key metrics (user activity, generation counts, etc.)
**And** Data can be exported or filtered

**Given** I monitor system health
**When** I view health metrics
**Then** System health indicators are displayed (FR73)
**And** Performance metrics are shown (response times, error rates, etc.)
**And** Alerts are displayed for critical issues (NFR-R9)

**Given** System issues are detected
**When** Alerts are triggered
**Then** Critical failures are logged and alerted (NFR-R9)
**And** I am notified of issues (TTS API failures, storage issues, database problems)
**And** Health check endpoints are available (NFR-R10)

### Story 10.6: 问题调查和内容审核

As an administrator,
I want to investigate user-reported issues and review content,
So that I can maintain platform quality and resolve problems.

**Acceptance Criteria:**

**Given** A user reports an issue
**When** I investigate the problem
**Then** I can access user's account details (FR74)
**And** I can view user's generation history (FR74)
**And** I can review error logs related to the user
**And** I can resolve or escalate the issue (FR74)

**Given** I review generated content
**When** I access content review
**Then** I can view audio file metadata (FR75)
**And** I can review source text and parameters
**And** I can take action if content violates policies

**Given** Issues are resolved
**When** I document resolution
**Then** Resolution is recorded
**And** User is notified (if applicable)
**And** Resolution is logged in audit trail

### Story 10.7: 存储管理和审计日志

As an administrator,
I want to manage storage usage and view audit logs,
So that I can optimize resources and maintain compliance.

**Acceptance Criteria:**

**Given** I am in admin interface
**When** I view storage management
**Then** Storage usage is displayed (FR76)
**And** I can view storage by user or overall
**And** Cleanup strategies can be configured (FR76)

**Given** I manage storage
**When** I configure cleanup policies
**Then** Storage policies can be set
**And** Automated cleanup can be scheduled
**And** Storage optimization recommendations are provided

**Given** I view audit logs
**When** I access audit log interface
**Then** All admin operations are logged (FR77)
**And** Logs include: user management, configuration changes, quota adjustments (FR77)
**And** Logs are searchable and filterable (FR78)

**Given** I review audit logs
**When** I investigate activities
**Then** Logs show who performed actions (FR78)
**And** Logs show when actions occurred
**And** Logs show what was changed
**And** Logs support compliance and troubleshooting (FR78)

---

## Epic 11: 数据导出和备份

用户可以导出和备份他们的数据，确保数据安全。

### Story 11.1: 音频文件和元数据导出

As a registered user,
I want to export my audio files and metadata in standard formats,
So that I can use my data in other systems or for backup purposes.

**Acceptance Criteria:**

**Given** I am logged in
**When** I navigate to export functionality
**Then** I can select audio files to export (FR93)
**And** I can choose export format (ZIP for files, JSON/CSV for metadata)
**And** Export options are clearly explained

**Given** I select files and format
**When** I initiate export
**Then** Audio files are packaged in ZIP archive (FR93)
**And** Metadata is exported in JSON or CSV format (FR93)
**And** Export process shows progress

**Given** Export is complete
**When** File is ready
**Then** Download starts automatically or download link is provided
**And** Exported file is complete and valid
**And** Metadata matches the audio files

### Story 11.2: 数据备份功能

As a registered user,
I want to backup my data,
So that I can restore it if needed.

**Acceptance Criteria:**

**Given** I am logged in
**When** I access backup functionality
**Then** I can initiate a backup of my data (FR94)
**And** Backup includes: audio files, metadata, groups, templates, user settings
**And** Backup process shows progress

**Given** Backup is initiated
**When** Backup is processed
**Then** All user data is backed up securely
**And** Backup is stored securely (encrypted, NFR-S6)
**And** Backup completion is confirmed

**Given** Backup is complete
**When** I view backup status
**Then** Backup date and time are recorded
**And** Backup size is shown
**And** I can download or manage backups

### Story 11.3: 数据恢复

As a registered user,
I want to restore my data from backup,
So that I can recover lost or corrupted data.

**Acceptance Criteria:**

**Given** I have a backup available
**When** I access restore functionality
**Then** Available backups are listed (FR95)
**And** I can select a backup to restore
**And** Restore options are clearly explained

**Given** I select a backup
**When** I initiate restore
**Then** Confirmation is required (destructive operation)
**And** Restore process shows progress
**And** Data is restored accurately

**Given** Restore is complete
**When** Data is restored
**Then** All restored data is available (FR95)
**And** Audio files are accessible
**And** Groups, templates, and settings are restored
**And** Restore completion is confirmed

---

## Epic 12: 通知和本地化

用户可以接收重要事件通知，并选择他们偏好的界面语言。

### Story 12.1: 事件通知

As a registered user,
I want to receive notifications for important events,
So that I am informed about quota status, generation completion, and system updates.

**Acceptance Criteria:**

**Given** Important events occur
**When** Events are triggered (quota low/exhausted, generation complete, system maintenance)
**Then** Notifications are sent (FR96)
**And** Notifications are displayed in-app or via email (based on preferences)
**And** Notifications are clear and actionable

**Given** I receive notifications
**When** I view them
**Then** Notifications are clearly formatted
**And** I can take action from notifications (if applicable)
**And** I can dismiss notifications

**Given** System maintenance is scheduled
**When** Maintenance is approaching
**Then** Users are notified in advance (FR96, NFR-R8)
**And** Maintenance window is clearly communicated
**And** Impact on service is explained

### Story 12.2: 通知偏好配置

As a registered user,
I want to configure my notification preferences,
So that I receive notifications in my preferred format and frequency.

**Acceptance Criteria:**

**Given** I am logged in
**When** I access notification settings
**Then** I can configure notification preferences (FR97)
**And** I can choose email notifications (FR97)
**And** I can choose in-app notifications (FR97)
**And** I can set preferences for different event types

**Given** I configure preferences
**When** Preferences are saved
**Then** Settings are stored in my profile
**And** Notifications are sent according to preferences
**And** Preferences can be updated at any time

### Story 12.3: 多语言界面支持

As a user,
I want to use the interface in my preferred language,
So that I can use the platform more effectively.

**Acceptance Criteria:**

**Given** The platform supports multiple languages
**When** I access language settings
**Then** Available languages are displayed (FR98)
**And** I can select my preferred interface language (FR99)
**And** Language selection is saved to my profile

**Given** I select a language
**When** Language is changed
**Then** Interface text is translated to selected language (FR98)
**And** All UI elements are localized
**And** Language persists across sessions

**Given** Interface is localized
**When** I use the platform
**Then** All text is in my selected language
**And** Date and number formats follow locale conventions
**And** Translations are accurate and natural

