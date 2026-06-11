# Page Override: 功能介绍 `/features`

> **优先级：** 本文件规则覆盖 `MASTER.md` 中的通用规则。
> **风格基准：** Bento Grid Showcase

---

## 页面目标

- 高密度、可扫读的功能价值展示
- 模块化卡片，移动端自动纵向堆叠

---

## 布局

| Section | 内容 |
|---------|------|
| 1. Hero | 一句话定位 + 次要 CTA |
| 2. Bento Grid | 3–6 个功能卡片，大小不一营造节奏 |
| 3. 技术/信任 | 简洁规格或社会证明 |
| 4. CTA | 注册 / 立即体验 |

**Bento 规则：**
- 卡片背景：`bg-card`，hover `shadow-md` + `translateY(-2px)`
- 图标：Lucide，品牌色 `text-primary` 或 `text-info`
- 栅格：`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`，关键特性占 `md:col-span-2`

---

## 动效

- 卡片 hover：200ms `ease-out`
- 可选：入场 `stagger` 30–50ms（需尊重 `prefers-reduced-motion`）

---

## 禁止

- 纯文字长段落（每卡 ≤ 2 行描述）
- 混用 emoji 与 SVG 图标
