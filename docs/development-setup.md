# 开发环境设置指南

> 生产部署与密钥管理见 [privacy-and-security.md](./privacy-and-security.md)。

## Supabase 配置（可选）

AudioFactory 支持**前端优先开发模式**，即使没有配置 Supabase 环境变量，应用也可以正常运行（用于前端开发和测试）。

### 配置 Supabase（用于完整功能）

如果您想测试完整的认证和数据库功能，需要配置 Supabase：

1. **创建 Supabase 项目**
   - 访问 https://supabase.com
   - 创建新项目
   - 获取项目 URL 和 API Key

2. **配置环境变量**
   - 创建 `.env.local` 文件（如果不存在）
   - 添加以下变量：
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

3. **运行数据库迁移**
   ```bash
   # 如果使用 Supabase CLI
   supabase db push
   
   # 或者直接在 Supabase Dashboard 中运行迁移
   # 文件位置: supabase/migrations/20241218000000_initial_schema.sql
   ```

### 前端优先开发模式

**无需配置 Supabase 即可：**
- ✅ 开发和测试前端 UI
- ✅ 测试音频生成界面（使用 mock 数据）
- ✅ 测试表单验证和交互
- ✅ 测试响应式设计

**需要配置 Supabase 才能：**
- ❌ 用户注册和登录
- ❌ 数据库操作
- ❌ 真实的音频生成（需要 Story 1.5 API 集成）

### 错误处理

如果看到 Supabase 相关错误：
- **开发环境**：应用会使用 mock 客户端，不会崩溃
- **生产环境**：需要配置正确的环境变量

### 当前状态

- ✅ 前端 UI 组件完整
- ✅ 设计系统已实现
- ✅ Mock 数据支持
- ⏳ 等待 Supabase 配置（用于认证功能）
- ⏳ 等待 Story 1.5 API 集成（用于真实音频生成）
