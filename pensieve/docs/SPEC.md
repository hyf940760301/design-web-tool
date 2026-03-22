# Pensieve — Design Web Tool 全量落地执行方案

> 版本：v1.0-Final | 基于两轮 QA 全量修订 | 2026-03-22

---

## 一、产品定位与核心价值

### 1.1 产品信息

| 项目 | 内容 |
|------|------|
| 产品代号 | **Pensieve** |
| 工具名称 | **Design Web Tool** |
| 品牌呈现 | "Pensieve" 以艺术字体 + 线形变化多色形式呈现，无独立 Logo 图标，代号即品牌标识 |
| 核心定位 | 垂直服务出海 3C 品类的轻量化 AI 驱动智能建站工具，覆盖 Shopify 独立站与 Kickstarter 众筹（重点日本市场）两大场景 |
| 核心价值 | 无需注册、无云端数据、无代码操作，在浏览器内完成全流程建站，清空缓存即清除数据 |
| 目标用户 | 出海业务人员、品牌运营、KS 众筹运营，零代码基础 |

### 1.2 双模式建站

| 模式 | 说明 |
|------|------|
| FAB 信息库辅助建站 | 上传 FAB xlsx 文件 → 解析为本地只读信息库 → 在编辑器中 @唤起内容辅助填充 prompt |
| 纯手动建站 | 无需上传任何文件，直接创建项目 → 新建页面 → 添加模块 → AI 生成 → 导出代码 |

---

## 二、不可突破的核心铁律

1. **绝对无数据库**：后端不接入任何数据库，所有用户数据 100% 存储在浏览器 LocalStorage + IndexedDB
2. **纯本地信息库**：FAB 信息库仅存在当前浏览器，无云端同步
3. **FAB 信息库只读**：1 份源文件 → 1 个 UUID 信息库，仅支持查看详情、内容插入、删除整库
4. **内容插入解耦**：插入到模块后与原信息库断开全部关联
5. **FAB 与建站解耦**：信息库为可选辅助，非建站前置条件
6. **AI 教练单轮 QA**：严禁多轮对话，单次生成所有提问 → 用户回答 → 一键优化
7. **AI 教练苏格拉底原则**：只问不答，严禁直接给出方案
8. **后端无状态高可用**：完全无状态，支持水平扩展
9. **单容器单命令启动**：`npm install && npm run dev` 一键启动前后端

---

## 三、技术栈与工程架构

### 3.1 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | React 18 + TypeScript + Vite 5 + Tailwind CSS + Shadcn UI + Zustand + React Router v6 + Socket.io-client + Axios + React Dropzone + xlsx + JSZip + Prettier |
| 后端 | NestJS + TypeScript + Express + Socket.io + PM2 + xlsx + JSZip + Prettier + @google/generative-ai (gemini-2.5-pro) + @nestjs/throttler + opossum + winston |
| 工程 | npm workspaces + concurrently（前后端同仓库同容器）|
| 容器化 | Docker + docker-compose |

### 3.2 Monorepo 启动架构

根目录 `package.json` 通过 npm workspaces 管理 `packages/frontend` 和 `packages/backend`，使用 `concurrently` 同时启动两个服务：

- `npm run dev` → 同时启动前端 (localhost:3000) + 后端 (localhost:3001)
- `npm run build` → 构建前端静态资源 + 编译后端
- `npm run start` → 生产模式，后端同时托管前端静态资源，单端口 3001 提供完整服务

开发环境通过 Vite proxy 转发 `/api` 和 `/socket.io` 到后端，解决跨域。

### 3.3 生产部署

- **Docker 单容器**：多阶段构建，生产镜像仅含 backend dist + frontend dist，前端静态资源由 NestJS 的 `useStaticAssets` 托管
- **PM2 集群**：按 CPU 核心数创建工作进程，自动负载均衡

---

## 四、ClawHub Skill 集成方案

### 4.1 已验证 Skill（直接安装）

| Skill | Slug | 集成场景 |
|-------|------|---------|
| Frontend Design Ultimate | `kesslerio/frontend-design-ultimate` | 模块 AI 生成 prompt 的前端规范层，反 AI 土味设计规则，多端响应式模式 |
| UI/UX Pro Max | `nextlevelbuild/ui-ux-pro-max` | 模块生成的配色/排版/UX 规范，AI 教练 UI 视角提问基础 |
| Copywriting | `anthropics/copywriting` | FAB 解析文案优化，模块文案生成，CTA 话术优化，AIDA/PAS/FAB 转化模型 |
| UI Audit | `tommygeoco/ui-audit` | 模块生成后自动做可用性校验提醒（非阻断式），AI 教练 UX 视角提问基础 |

### 4.2 自建 Prompt 模板（替代不存在的 Skill）

| 能力域 | 替代方案 | Prompt 数据来源 |
|--------|---------|----------------|
| Shopify 开发规范 | 自建 `shopify-theme-spec.ts` prompt 模板 | Shopify 2.0 Theme 官方文档 + Liquid 语法规范 + Dawn 主题结构 |
| SEO & CRO | 自建 `seo-cro-spec.ts` prompt 模板 | Google SEO 最佳实践 + Shopify CRO 指南 + Core Web Vitals 标准 |
| 出海合规 | 自建 `compliance-spec.ts` prompt 模板 | FTC 广告法 + GDPR + 日本景表法 + 各国电商合规要点 |
| KS 众筹建站 | 自建 `kickstarter-spec.ts` prompt 模板 | KS Creator Handbook + 百万美金项目结构 SOP + KS 页面规范 |

### 4.3 集成触发规则

```
模块 AI 生成时：
  ├─ 必选注入：Frontend Design Ultimate + UI/UX Pro Max + Copywriting
  ├─ 平台 = Shopify → 追加注入：shopify-theme-spec
  ├─ 平台 = KS 众筹 → 追加注入：kickstarter-spec
  └─ 生成完成后 → UI Audit 做非阻断式可用性提醒

AI 教练提问生成时：
  ├─ 营销视角 → Copywriting + seo-cro-spec
  ├─ UI/UX 视角 → UI/UX Pro Max + UI Audit
  ├─ Shopify 视角 → shopify-theme-spec
  ├─ 合规视角 → compliance-spec
  └─ KS 视角 → kickstarter-spec

FAB 文件解析后：
  └─ Copywriting Skill 做文案优化和多语言翻译增强
```

---

## 五、AI 能力层

### 5.1 大模型

| 用途 | 模型 | 调用方式 |
|------|------|---------|
| 模块代码生成 | Gemini 2.5 Pro | WebSocket 长连接，流式输出 + 进度推送 |
| AI 教练提问生成 | Gemini 2.5 Pro | REST API POST |
| AI 教练 prompt 优化 | Gemini 2.5 Pro | REST API POST |
| FAB 文案优化/翻译 | Gemini 2.5 Pro | REST API POST |
| AI 图像生成 | Gemini Imagen（原生图像生成能力）| REST API POST |

### 5.2 模块代码生成 Prompt 结构

```
[System Prompt]
├── Frontend Design Ultimate Skill 完整规范
├── UI/UX Pro Max 配色/排版/UX 规范数据
├── 平台专属规范（Shopify / KS / 通用）
├── 全局样式设置（用户自定义的品牌色/字体）
└── 输出格式要求：响应式 React 组件 + Tailwind CSS

[User Prompt]
├── 用户主指令输入
├── 插入的 FAB 信息库内容（结构化标签形态）
├── 选中的快捷标签（排版/平台/风格/功能）
└── 上传的素材引用

[Output Constraints]
├── 输出完整的 React + TypeScript + Tailwind 组件代码
├── 必须包含 PC / 平板 / 移动端三端响应式适配
├── Copywriting Skill 的 AIDA/PAS/FAB 文案模型自动应用
└── 代码可直接渲染预览
```

### 5.3 导出代码格式

| 导出类型 | 输出格式 | 说明 |
|---------|---------|------|
| 标准网站代码包 | 原生 HTML + CSS + JS | 响应式，可直接浏览器打开预览 |
| Shopify 站点代码包 | 原生 HTML + CSS + JS（Shopify 兼容结构）| 符合 Shopify 2.0 Section 规范，可直接导入 |
| 单一 ZIP 包 | 包含所有页面 + 路由 + 静态资源 | 所见即所得，导出 = 预览效果 |

> 因为采用响应式布局，无需分别导出三端代码包，一套代码自适应所有设备。

---

## 六、FAB 文件解析规范

### 6.1 支持格式

仅支持 `.xlsx` 格式，严格按照 `fab-template.xlsx` 的 Schema 校验。

### 6.2 核心读取 Sheet（4 个）

#### Sheet 1：FAB核心文档

| 规则 | 说明 |
|------|------|
| 数据起始 | Row 1-5 为备注说明，Row 6 为表头，Row 7 起为数据行（固定格式） |
| 表头 Schema | `Feature大类` · `Feature小类` · `Technology` · `Specs参数` · `Advantage` · `Benefits` · `优势等级` |
| 优势等级枚举 | P0（核心竞争优势）· P1（明显优势）· P2（行业持平）· P3（待优化） |
| Advantage 分级 | S级 · A级 · B级 · C级 |
| 合并单元格处理 | Feature大类列存在合并单元格，需向下填充 |

#### Sheet 2：Brand House

| 规则 | 说明 |
|------|------|
| 数据结构 | Key-Value 结构（A列=字段名/标签，B列=子字段，C列=值） |
| 基础字段 | 产品名称 · Positioning(产品定位) · Slogan · 竞品对比(1-N组) |
| KSP 组 | **动态 1-5 组**，每组结构：KSP名称 → 卖点文案 → 用户痛点 → 竞品短板 → VOC证据 |
| Target Audience | 每组 KSP 对应一组：目标群体 → 人群画像 → 使用场景 → 痛点需求 → 转化动机 → 转化顾虑 → Reasons to Believe |
| RTB 部分 | **动态 1-N 个**，类型：技术RTB · 体验RTB · 情感RTB · 社会RTB |
| 检测逻辑 | 通过扫描 A 列中 "KSP" 关键词定位 KSP 组起始行，"RTB" 关键词定位 RTB 起始行 |

#### Sheet 3：卖点排序

| 规则 | 说明 |
|------|------|
| 数据起始 | Row 1 为表头，Row 2 起为数据行 |
| 表头 Schema | `排序` · `卖点` · `核心论据` · `对应用户痛点/需求` · `差异化` · `差异化理由` · `需求` · `需求理由` · `数据` · `数据理由` · `综合` · `类型` · `VOC频次` |
| 排序规则 | 表格行顺序即卖点优先级 |

#### Sheet 4：核心优势总结

| 规则 | 说明 |
|------|------|
| 数据起始 | Row 1 为表头，Row 2 起为数据行 |
| 表头 Schema | `#` · `核心优势` · `详细说明` · `竞品对比（双面分析）` |

### 6.3 校验策略

- **严格模式**：Sheet 名称必须精确匹配，列名必须精确匹配模板表头
- 任何不匹配直接抛出异常：「请使用 FAB 营销工具生成的标准格式文件」
- 不做模糊匹配，不做自动修复
- 其余 Sheet（竞品全量参数对比、VOC用户声音等 11 个）完全忽略

### 6.4 解析后的数据模型

```typescript
interface FABLibrary {
  id: string                    // UUID
  fileName: string              // 源文件名
  createdAt: string             // 解析时间
  productName: string           // 来自 Brand House

  fabCore: FABCoreItem[]        // FAB核心文档数据
  brandHouse: BrandHouse        // Brand House 结构化数据
  sellingPoints: SellingPoint[] // 卖点排序数据
  coreAdvantages: CoreAdvantage[] // 核心优势数据
}

interface FABCoreItem {
  featureCategory: string       // Feature大类
  featureSubCategory: string    // Feature小类
  technology: string            // Technology
  specs: string                 // Specs参数
  advantage: string             // Advantage 完整文本
  advantageGrade: 'S' | 'A' | 'B' | 'C'
  benefits: string              // Benefits
  priorityLevel: 'P0' | 'P1' | 'P2' | 'P3'
  priorityNote: string          // 优势等级备注
}

interface BrandHouse {
  productName: string
  positioning: string
  slogan: string
  competitors: CompetitorComparison[]
  kspGroups: KSPGroup[]         // 动态 1-5 组
  rtbList: RTBItem[]            // 动态 1-N 个
}

interface KSPGroup {
  index: number
  title: string                 // KSP 标题
  description: string           // 卖点文案
  userPainPoint: string
  competitorWeakness: string
  vocEvidence: string
  targetAudience: {
    group: string
    persona: string
    scenario: string
    painPoint: string
    conversionMotivation: string
    conversionConcern: string
    reasonsToBelieve: string
  }
}

interface RTBItem {
  type: string                  // 技术RTB / 体验RTB / 情感RTB / 社会RTB
  content: string
}
```

---

## 七、核心功能模块

### 7.1 验证首屏（滑块登录页）

**功能**：防爬虫验证 + 品牌宣传首屏

**页面内容**：
- 全屏主渐变背景
- 页面上半部分：「Pensieve」艺术字体品牌标识（线形变化多色）+ 「Design Web Tool」名称 + 工具简介文案 + 核心功能宣传（3-4 个价值点卡片）
- 页面下半部分：居中滑块验证组件
- 验证通过后渐变过渡到首页

**后端逻辑**：验证通过 → 生成 24h 临时令牌（内存存储）→ 前端存内存 → 刷新需重新验证

### 7.2 首页

- 项目卡片列表（从 LocalStorage 读取）
- 创建新项目入口（设置名称 + 选择平台：Shopify / KS众筹 / 通用独立站）
- FAB 信息库全局入口
- 暗色/亮色主题切换

### 7.3 FAB 信息库模块

**定位**：全局模块 + 项目内嵌模块双重身份

- **全局维度**：首页导航可进入信息库管理，上传/查看/删除信息库
- **项目内嵌**：编辑器内左侧面板可展开信息库，@唤起内容，选中后以标签/卡片形态插入输入框

**信息库子库分类**：
- 文案库（按语言：英文 / 日文 / 中文）
- 布局库
- 排版库
- 卖点库
- 素材库

用户可在输入框操作时切换不同子库，选中内容以结构化卡片形态嵌入，最终组装成完整的 prompt 发送给 Gemini。

**Prompt 组装逻辑**：
```
最终 Prompt = System Prompt（Skill规范 + 全局样式）
            + User Prompt（用户手动输入的指令）
            + FAB Context（从信息库插入的结构化内容，以 XML 标签包裹）
            + Tags（用户点选的快捷标签）
            + Assets（上传的素材引用描述）
```

### 7.4 项目编辑器（核心主页面）

#### 布局结构（三栏式，参考 Framer 美学）

```
┌──────────────────────────────────────────────────────────┐
│ 顶部导航：项目名 · 页面Tabs · 预览/开发模式切换 · 三端切换 · 导出 │
├────────┬────────────────────────────────┬─────────────────┤
│ 左栏    │         中间画布预览区           │     右栏        │
│ 240px  │         自适应宽度              │     320px       │
│        │                                │                 │
│ 模块树  │    模块渲染预览                  │ 属性编辑面板     │
│ 图层列表│    （PC/平板/移动端切换）         │ - 颜色选择器    │
│ 拖拽排序│                                │ - 文字编辑      │
│        │                                │ - 间距调整      │
│ ────── │                                │ - 图片替换      │
│ FAB库  │                                │ - 动画配置      │
│ 子库切换│                                │ - 响应式微调    │
│ @唤起  │                                │                 │
│        │                                │                 │
│ ────── │                                │                 │
│ 模块输入│                                │                 │
│ 快捷标签│                                │                 │
│ AI教练 │                                │                 │
├────────┴────────────────────────────────┴─────────────────┤
│ 底部状态栏：连接状态 · 生成进度 · 自动保存状态                   │
└──────────────────────────────────────────────────────────┘
```

#### 页面管理

- 每个项目支持创建多个独立页面
- 页面通过顶部 Tab 切换
- 每个页面有独立名称、路由地址
- 每个页面的模块独立管理

#### 模块管理

- 每个页面由多个模块纵向堆叠组成
- 模块间支持拖拽排序（上下顺序）
- 左栏模块树实时反映当前页面的模块列表和顺序
- 点击模块 → 右栏展示该模块的属性编辑面板

#### 预览/开发模式切换

- **预览模式**：画布区展示最终渲染效果，所见即所得
- **开发模式**：画布区展示代码视图（只读），方便技术人员检查

#### 三端预览切换

- 画布区顶部三个设备图标（PC / 平板 / 移动）
- 点击切换画布宽度：1440px / 768px / 375px
- 一套响应式代码，不同宽度自动适配

### 7.5 模块编辑与 AI 生成

#### 模块输入区

- **主指令输入框**：自适应高度，占位提示：「描述你想要的模块效果，如 "3C 无线耳机的核心卖点模块，3 栏图文排版，突出 24h 续航和 ANC"，输入 @ 可唤起 FAB 信息库」
- **快捷标签**（4 组可点选，点击追加到输入框）：
  - 排版布局：单栏 · 双栏 · 三栏 · 网格 · 瀑布流 · 左图右文 · 全屏
  - 平台适配：Shopify Section · KS 众筹 · 通用 Web
  - 视觉风格：科技感 · 极简 · 高端奢华 · 活力运动 · 日系清新
  - 功能需求：视频背景 · 倒计时 · 对比表格 · FAQ 手风琴 · 轮播

#### 操作按钮

- 「生成模块」→ WebSocket 发送生成请求
- 「AI 教练优化」→ REST API 获取提问
- 「保存到模块库」→ 保存完整代码到 LocalStorage（按项目隔离）
- 「重置」→ 清空输入

#### 生成进度反馈（步骤卡片 + 子进度）

右侧浮出进度卡片，每个步骤展示子进度：

```
┌─ 生成进度 ──────────────────────┐
│                                 │
│ ✅ 1. 解析用户指令               │
│    └ 识别模块类型: 功能展示模块   │
│    └ 解析平台要求: Shopify       │
│    └ 提取关键内容: 3 条卖点      │
│                                 │
│ ⏳ 2. 生成模块代码               │
│    └ 生成 HTML 结构 ████░░ 60%  │
│    └ 生成 CSS 样式 等待中...     │
│    └ 生成交互逻辑 等待中...      │
│                                 │
│ ○ 3. 优化与适配                  │
│    └ 响应式适配                  │
│    └ 文案优化                    │
│    └ 可用性检查                  │
│                                 │
│ ○ 4. 渲染预览                   │
│                                 │
│ [取消生成]                      │
└─────────────────────────────────┘
```

### 7.6 预设模块类型

#### 出海 3C 电商通用模块（5 套）

1. **Hero Banner** — 全屏主视觉，大标题 + 副标题 + CTA + 产品渲染图
2. **Feature Grid** — 核心卖点网格展示，图标 + 标题 + 描述，支持 3/4/6 栏
3. **Specs Comparison** — 产品参数对比表，支持与竞品横向对比
4. **Social Proof** — 用户评价/媒体背书轮播，星级评分 + 引用文案
5. **CTA Section** — 底部转化区，限时优惠 + 价格展示 + 加购按钮

#### Shopify 高标准模块（5 套）

1. **Shopify Hero with Video** — 支持自动播放视频背景 + 叠加文案层
2. **Product Story** — 品牌故事纵向滚动，图文交替 + 视差效果
3. **Trust Badges** — 认证/物流/售后承诺图标栏
4. **FAQ Accordion** — 常见问题手风琴组件，SEO 友好
5. **Footer with Newsletter** — 多列导航 + 邮件订阅 + 社交图标

#### KS 众筹高标准模块（5 套）

1. **Campaign Hero** — 众筹标题 + 视频 + 筹款进度条 + Backer 数
2. **Reward Tiers** — 档位卡片展示，价格 + 描述 + 预计交付
3. **Timeline/Roadmap** — 项目里程碑时间线
4. **Team Introduction** — 团队成员卡片网格
5. **Stretch Goals** — 解锁目标进度展示

### 7.7 可视化属性编辑面板（增强 Level 1）

点击画布中的模块后，右栏展示该模块的可编辑属性：

| 属性类别 | 可编辑项 |
|---------|---------|
| 文字 | 标题/副标题/正文的文本内容、字号、字重、颜色、对齐 |
| 颜色 | 背景色、文字色、按钮色、渐变配置（取色器 + 品牌色快捷选择） |
| 间距 | 模块内外边距（上/下/左/右独立调节，滑块 + 数值输入） |
| 图片 | 图片替换（上传/从素材库选择）、圆角、阴影 |
| 按钮 | 按钮文案、颜色、圆角、大小、链接地址 |
| 动画 | 入场动画类型（fade-in / slide-up / scale）、时长、延迟 |
| 布局 | 栏数切换（适用于 Grid 类模块）、对齐方式 |

所有修改实时反映到画布预览，无需任何代码操作。

### 7.8 AI 辅助教练

**触发入口**：模块输入区的「AI 教练优化」按钮

**交互流程**：
1. 点击按钮 → REST API 发送当前输入内容 + 选择的专家视角
2. 后端返回分视角苏格拉底式提问列表（总计不超过 15 个）
3. 前端以卡片表单展示，每个提问对应一个文本输入框
4. 用户填写回答 → 点击「一键优化生成指令」
5. REST API 返回优化后的完整 prompt → 自动填入主输入框
6. 清空所有临时数据

**专家视角与固定提问模板**：

| 专家视角 | 提问内容 |
|---------|---------|
| 营销转化专家 | ① 核心目标用户是谁？他们最迫切的未满足需求？② 用户看完后应完成什么核心动作？用什么驱动？③ 核心差异化优势是什么？不可替代性？④ 用户看完后应产生什么核心认知？ |
| UIUX 设计专家 | ① 用户第一眼最先注意到的核心信息？② 用户在什么场景下浏览？移动端碎片化还是 PC 深度阅读？③ 传递什么品牌调性？科技感还是亲民感？④ 在转化路径中承担什么角色？ |
| Shopify 建站专家 | ① 在独立站中承担什么转化角色？是否需要和购物车联动？② 是否需要适配多语言多货币？③ 是否需要引导进入产品详情页/加购路径？ |
| 出海合规专家 | ① 主要面向哪个国家/地区？是否需要适配当地广告合规？② 产品参数/认证/效果承诺是否有合规依据？ |
| KS 众筹专家 | ① 如何向 backer 传递项目可信度与可行性？② 通过此模块解决 backer 哪些核心顾虑？ |

### 7.9 代码导出

- 点击顶部「导出代码」按钮
- 通过 WebSocket 发送打包请求（项目全量数据 + 导出类型）
- 后端将 React 组件转换为原生 HTML + CSS + JS
- 响应式布局，一套代码适配所有设备
- 打包为 ZIP 下载
- 导出效果 = 预览效果，所见即所得

---

## 八、UIUX 设计规范

### 8.1 设计语言

**核心风格**：暖质极简 · 专业艺术感，以 Framer 为美学标杆

### 8.2 双主题色彩系统

#### 亮色模式

| 色彩角色 | 色值 | 用途 |
|---------|------|------|
| 主色（暖砂棕） | `#B7947F` | 主要按钮、选中态、品牌强调 |
| 主色 Hover | `#C8A995` | 主色浅 10% |
| 主色 Active | `#A3806B` | 主色深 10% |
| 主色淡 | `#E8D8CD` | 标签背景、浅色填充 |
| 辅助色1（柔暖橘） | `#E9B88F` | 渐变辅助、进度条、高亮 |
| 辅助色2（清暖绿） | `#A9B79F` | 成功状态、完成标识 |
| 辅助色3（柔暖红） | `#C98A8A` | 警告、删除、错误 |
| 页面背景 | `#FFFBF7` | 全局背景 |
| 卡片背景 | `#FFFFFF` | 卡片、面板、弹窗 |
| 一级文本 | `#3D3630` | 标题、重要内容 |
| 二级文本 | `#6B635C` | 正文、描述 |
| 三级文本 | `#9A928A` | 辅助信息、占位符 |
| 分割线 | `#F0EBE6` | 分割线、边框 |
| 主渐变 | `linear-gradient(90deg, #B7947F 0%, #E9B88F 100%)` | 主要渐变按钮、进度条 |
| 背景渐变 | `linear-gradient(180deg, #FFFBF7 0%, #F8F2ED 100%)` | 页面背景渐变 |

#### 暗色模式

| 色彩角色 | 色值 |
|---------|------|
| 页面背景 | `#1A1614` |
| 卡片背景 | `#242019` |
| 一级文本 | `#F5EDE6` |
| 二级文本 | `#A89E94` |
| 三级文本 | `#6B635C` |
| 分割线 | `#332E28` |
| 主色 | `#C8A995`（亮色模式主色浅化以适应暗色背景） |
| 其余辅助色 | 同亮色模式，亮度微调 +10% |

### 8.3 字体系统

| 层级 | 中文字体 | 英文/数字字体 | 尺寸 | 字重 | 行高 |
|------|---------|-------------|------|------|------|
| 品牌标识 | - | Playfair Display（Pensieve 专属） | 28-36px | 700 | 1.1 |
| 大标题 | Source Han Sans CN | Inter | 24-32px | 600 | 1.2 |
| 中标题 | Source Han Sans CN | Inter | 18-22px | 500 | 1.3 |
| 小标题 | Source Han Sans CN | Inter | 16px | 500 | 1.4 |
| 正文 | Source Han Sans CN | Inter | 14px | 400 | 1.5 |
| 辅助文本 | Source Han Sans CN | Inter | 12px | 400 | 1.5 |
| 代码 | - | JetBrains Mono | 13px | 400 | 1.6 |

### 8.4 图标系统

使用 **Heroicons Solid**（面性图标），保持与暖质极简风格的视觉统一。

### 8.5 交互规范

| 交互类型 | 规范 |
|---------|------|
| 动效时长 | 轻量交互 200ms，重交互 300ms，缓动函数 ease-out |
| 点击反馈 | scale(0.98) + 底色加深 |
| Hover 反馈 | 柔和底色变化 / 阴影加深 |
| 拖拽反馈 | 透明度 0.7 + 阴影加深 + 吸附占位线 |
| 输入 Focus | 边框渐变高亮（主色渐变边框） |
| 主题切换 | 全局 300ms 过渡，无闪烁 |

### 8.6 组件设计标准

| 组件 | 规范 |
|------|------|
| 按钮 | 主要按钮：主渐变背景 + 白色文字，高 40px，圆角 10px；次要按钮：透明背景 + 主色文字 + 主色边框 |
| 卡片 | 白色背景（暗色模式 #242019），圆角 12px，阴影 `0 2px 8px rgba(0,0,0,0.06)` |
| 输入框 | 高 40px，圆角 8px，边框 `#F0EBE6`，Focus 态主色渐变边框 |
| 标签 | 高 28px，圆角 6px，主色淡背景 + 主色文字 |
| 模态框 | 居中弹出，背景遮罩 `rgba(0,0,0,0.4)`，圆角 16px |
| Toast | 右上角浮出，300ms 滑入，3s 自动消失 |

---

## 九、后端稳定性要求

### 9.1 WebSocket 连接管理

- 基于 Socket.io，心跳 15s，超时 30s 触发重连
- 指数退避重连：1s → 2s → 4s → 8s → 16s，最大 30s
- 页面切换不销毁连接，Web Worker 维持保活
- 断连 10 分钟内任务可恢复，超时自动销毁

### 9.2 限流与熔断

| 接口 | 限流规则 |
|------|---------|
| 滑块验证 | 10 次/分钟/IP |
| AI 生成 | 20 次/分钟/IP |
| FAB 解析 | 30 次/分钟/IP |
| AI 教练 | 30 次/分钟/IP |

第三方 AI 接口错误率 > 5% 时自动熔断（Opossum），返回友好提示。

### 9.3 超时控制

| 操作 | 超时 |
|------|------|
| AI 模块生成 | 120s |
| 代码打包导出 | 60s |
| FAB 文件解析 | 30s |

### 9.4 幂等性

所有非查询接口校验唯一请求 ID，10 分钟内同 ID 仅处理一次。

### 9.5 安全

- CORS：生产仅同域，开发仅 localhost:3000
- 全参数 class-validator 校验
- Prompt 内容安全过滤
- 临时数据请求完成即销毁

### 9.6 日志

- Winston 全链路日志，每个请求带唯一 Trace ID
- 仅记录 Trace ID、接口名、耗时、错误类型
- 不记录任何用户数据/prompt/生成结果
- 生产仅 warn + error 级别

---

## 十、API 接口清单

### 10.1 REST API

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/verify-slider` | 滑块验证，返回 24h 临时令牌 |
| POST | `/api/fab/parse` | 上传 xlsx 文件，解析为结构化信息库数据 |
| POST | `/api/ai-coach/generate-questions` | 生成 AI 教练分视角提问列表 |
| POST | `/api/ai-coach/optimize-prompt` | 整合用户回答，生成优化后的 prompt |
| GET | `/health` | 健康检查 |

### 10.2 WebSocket Events

| 事件 | 方向 | 说明 |
|------|------|------|
| `module:generate` | Client → Server | 发送模块生成请求（指令 + 样式 + 平台 + 任务ID + 令牌） |
| `module:progress` | Server → Client | 推送生成进度（步骤 + 子进度 + 百分比） |
| `module:complete` | Server → Client | 生成完成，返回完整组件代码 |
| `module:error` | Server → Client | 生成失败，返回错误信息 |
| `module:cancel` | Client → Server | 取消生成任务 |
| `export:start` | Client → Server | 发送代码打包请求（项目数据 + 导出类型 + 任务ID） |
| `export:progress` | Server → Client | 推送打包进度 |
| `export:complete` | Server → Client | 打包完成，返回 ZIP 二进制 |
| `export:error` | Server → Client | 打包失败 |
| `heartbeat` | 双向 | 心跳保活 |

---

## 十一、前端本地存储 Schema

| Key | 存储位置 | 说明 |
|-----|---------|------|
| `pensieve_projects` | LocalStorage | 所有项目列表及其页面/模块数据 |
| `pensieve_fab_libraries` | LocalStorage | 所有 FAB 信息库解析后的结构化数据 |
| `pensieve_module_library_{projectId}` | LocalStorage | 按项目隔离的已保存模块库（完整代码） |
| `pensieve_global_styles` | LocalStorage | 全局样式设置 |
| `pensieve_theme` | LocalStorage | 当前主题（light / dark） |
| `pensieve_assets` | IndexedDB | 用户上传的素材文件（图片/视频等大文件） |

---

## 十二、用户核心操作流程

### 主流程（纯手动建站，无前置依赖）

```
滑块验证 → 进入首页 → 创建项目（选平台）
  → 新建页面（设名称+路由）→ 添加模块
  → 输入指令 / 选快捷标签 / AI教练优化
  → 生成模块（WebSocket 实时进度）
  → 在画布预览 → 属性面板微调样式
  → 拖拽调整模块顺序
  → 切换三端预览确认
  → 重复添加更多模块
  → 导出代码包 ZIP 下载
```

### 辅助流程（FAB 信息库，可随时切入）

```
任意环节 → 上传 FAB xlsx → 后端解析 → 前端存入本地
  → 编辑器中 @ 唤起信息库
  → 切换子库（文案/卖点/布局...）
  → 选中内容（标签/卡片形态插入输入框）
  → 配合手动指令 → 生成模块
```

---

## 十三、前端路由结构

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 滑块验证首屏 | 未验证时展示 |
| `/home` | 首页/项目列表 | 验证通过后进入 |
| `/fab-library` | FAB 信息库管理 | 全局信息库查看/上传/删除 |
| `/project/:id` | 项目编辑器 | 三栏式编辑器主页面 |

---

## 十四、部署配置清单

| 文件 | 说明 |
|------|------|
| `Dockerfile` | 多阶段构建，生产镜像含 backend dist + frontend dist |
| `docker-compose.yml` | 单容器部署，环境变量：GEMINI_API_KEY |
| `packages/backend/pm2.config.js` | PM2 集群模式配置 |
| `packages/backend/.env.example` | 环境变量模板 |

### 环境变量

| 变量 | 说明 | 必填 |
|------|------|------|
| `GEMINI_API_KEY` | Google Gemini 2.5 Pro API Key | 是 |
| `PORT` | 后端服务端口，默认 3001 | 否 |
| `NODE_ENV` | development / production | 否 |

---

## 十五、MVP 范围界定

### 核心交付（必须完整实现）

- [x] 滑块验证首屏 + 品牌宣传
- [x] 项目管理（创建/编辑/删除/复制）
- [x] 多页面管理（Tab 切换 + 独立路由）
- [x] 模块化编辑器（三栏布局 + 模块树 + 拖拽排序）
- [x] AI 模块生成（WebSocket + 步骤进度卡片）
- [x] 可视化属性编辑面板（增强 Level 1）
- [x] 三端响应式预览切换
- [x] 预览/开发模式切换
- [x] FAB xlsx 解析 + 本地只读信息库
- [x] @唤起信息库内容（标签/卡片形态插入）
- [x] AI 辅助教练（单轮 QA 苏格拉底式）
- [x] 代码导出 ZIP（HTML + CSS + JS，所见即所得）
- [x] 15 套预设模块模板（3C通用 + Shopify + KS众筹各 5 套）
- [x] 暗色/亮色主题切换
- [x] 4 个 ClawHub Skill 安装 + 4 个自建 Prompt 模板
- [x] 完整 Docker + docker-compose 部署配置
- [x] npm install && npm run dev 一键启动

### 后续迭代方向（不在 MVP 范围内）

- AI 图像生成（Gemini Imagen 集成）
- 模块库跨项目共享
- 更多 FAB 子库分类
- 高级可视化编辑能力升级
- 多语言界面切换
- 团队协作能力
