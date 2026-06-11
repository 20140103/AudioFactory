# Page Override: 音频生成 `/generate`

> **优先级：** 本文件规则覆盖 `MASTER.md` 中的通用规则。
> **风格基准：** AI-Native UI + AI-Driven Dynamic Landing

---

## 页面目标

- **Show, don't tell**：访客进入即可输入文本并试听，无需注册或复杂配置
- **即时反馈**：生成过程有可见、可感知的 AI 工作状态
- **低摩擦**：默认参数已优化，高级选项对访客隐藏

---

## 布局结构

| 区域 | 规则 |
|------|------|
| Hero（访客） | 标题 + 单行价值主张 + 文本输入区即为 Hero，无多余装饰 |
| 双栏（桌面） | 左 3/5 编辑区，右 2/5 固定试听面板（`sticky top-6`） |
| 底栏（移动） | 试听/下载操作固定在底部，不遮挡输入区 |
| Chrome | 极简：无厚重边框装饰，用留白和淡紫背景区分层次 |

---

## 交互与动效

| 状态 | 表现 | 时长 |
|------|------|------|
| 生成中 | 按钮 `isLoading` + 波形/脉冲指示器（`generation-pulse`） | 持续至完成 |
| 成功 | 音频播放器平滑显现（`animate-in fade-in`） | 200–300ms |
| 错误 | Alert 近场展示，附重试路径 | 即时 |
| Hover | 可点击元素 `cursor-pointer`，过渡 150–300ms | — |
| 减少动效 | 遵循 `prefers-reduced-motion`，禁用脉冲/位移动画 | — |

**禁止：**
- 生成超过 300ms 仍无视觉反馈
- 用 emoji 作功能图标
- 布局抖动的 hover scale（`transform` 仅限 `translateY(-1px)` 且不挤占邻元素）

---

## 色彩（本页）

沿用 `MASTER.md` 全局 token，本页额外约定：

| 用途 | Token / 类名 |
|------|-------------|
| 访客主 CTA | `bg-gradient-brand` 或 `from-primary to-info` |
| 生成中指示 | `text-info` 脉冲点 |
| 输入区焦点 | `ring-ring`（primary 紫） |
| 卡片强调（访客） | `border-primary/20 shadow-md` |

---

## 组件约定

### 文本输入
- 占位符给出具体示例（「抱抱、坐下、过来…」）
- 快速示例按钮：`variant="secondary"`，一键填入
- 字数统计近场显示，错误信息在字段下方

### 试听面板
- 未生成：虚线占位 + 引导文案
- 已生成：`AudioPlayer` + 主操作按钮纵向排列
- 访客：试听免费，下载计次提示在按钮下方

### 按钮层级
1. **主**：试听 / 重新试听（`default` 或品牌渐变）
2. **次**：保存到音频库 / 下载（`secondary`）
3. 同一屏仅一个主 CTA

---

## 无障碍

- 表单字段有可见 `<Label>`
- `aria-busy` / `aria-live="polite"` 用于生成状态
- 焦点环可见（`focus-visible:ring-2`）
- 触控目标 ≥ 44px（移动主按钮 `h-12`）

---

## Pre-Delivery（本页）

- [ ] 访客 3 步内完成首次试听（输入 → 试听 → 播放）
- [ ] 生成中有明确 loading 状态
- [ ] 375px 无横向滚动，底栏不挡输入
- [ ] 登录用户侧边栏布局正常（`ml-64`）
- [ ] 参数变更后旧试听自动清除
