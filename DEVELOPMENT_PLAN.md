# 自动简历设计优化网页 — 后续开发计划

> **文档版本**: v1.0  
> **制定日期**: 2025-07-11  
> **制定人**: 许清楚（产品经理）  
> **项目定位**: 面向应届生与职场人士的纯前端 SPA 简历制作工具，无需注册，LocalStorage 持久化  
> **技术栈**: React 19 + TypeScript + Vite + Tailwind CSS + React Context/useReducer

---

## 一、项目现状总览

### 1.1 已完成功能矩阵

| 阶段 | 功能模块 | 状态 | 关键实现 |
|------|---------|------|---------|
| MVP | 单份简历完整录入 | ✅ 完成 | ResumeContext + useReducer（24种Action） |
| MVP | 5套模板 | ✅ 完成 | classic/minimal/creative/tech-blue/executive |
| MVP | 智能排版（4档） | ✅ 完成 | autoLayout.ts（宽松/标准/紧凑/超量） |
| MVP | 内容优化评分 | ✅ 完成 | contentScore.ts（0-100分 + 改写建议） |
| MVP | PDF导出 | ✅ 完成 | window.print() + @media print |
| MVP | LocalStorage 草稿 | ✅ 完成 | storage.ts（500ms防抖自动保存） |
| MVP | 模块拖拽排序 | ✅ 完成 | @dnd-kit |
| MVP | 头像上传裁剪 | ✅ 完成 | react-image-crop，25mm×35mm |
| Phase 1 | Toast 通知系统 | ✅ 完成 | Toast.tsx |
| Phase 1 | 表单验证 | ✅ 完成 | validation.ts（姓名/邮箱/手机号） |
| Phase 1 | 头像文件大小检测 | ✅ 完成 | AvatarUploader.tsx |
| Phase 1 | 新手引导 Onboarding | ✅ 完成 | OnboardingModal.tsx（4步引导） |
| Phase 1 | 快捷键支持 | ✅ 完成 | Ctrl+S/P/E |
| Phase 1 | 预览缩放控制 | ✅ 完成 | 50%-200% |
| Phase 1 | 响应式布局优化 | ✅ 完成 | 移动端Tab切换 |
| Phase 3（提前） | LLM智能润色 | ✅ 完成 | aiService.ts（DeepSeek API） |
| Phase 3（提前） | 简历导入 | ✅ 完成 | resumeParser.ts（txt/docx/pdf） |
| Phase 2 | 多份简历管理 | ❌ 未开始 | — |
| Phase 2 | JSON导入导出 | ❌ 未开始 | — |
| Phase 3 | 在线分享链接 | ❌ 未开始 | — |

### 1.2 当前技术架构关键点

```
src/
├── types/resume.ts          # Resume 接口定义（单份简历结构）
├── store/
│   ├── ResumeContext.ts      # Context 定义
│   ├── ResumeProvider.tsx    # Provider：loadResume → useReducer → saveResume
│   ├── resumeReducer.ts      # Reducer（24种 Action）
│   └── useResume.ts          # useResume Hook
├── utils/
│   ├── storage.ts            # LocalStorage 读写（key: resume-draft-v1，单份）
│   ├── autoLayout.ts         # 自动排版引擎
│   ├── contentScore.ts       # 内容评分引擎
│   ├── defaultResume.ts      # 默认简历数据
│   ├── validation.ts         # 表单验证
│   ├── resumeParser.ts       # 简历解析（txt/docx/pdf）
│   └── resumeExtractor.ts    # 简历信息提取
├── services/aiService.ts     # AI润色服务（DeepSeek API）
├── components/               # 20+ 组件
└── pages/
    ├── HomePage.tsx          # 首页（模板预览 + 功能介绍）
    └── EditorPage.tsx        # 编辑器（左表单 + 右预览）
```

**核心约束**:
- LocalStorage key: `resume-draft-v1`，当前仅存**单份** Resume 对象
- 路由: `/`（首页）、`/editor`（编辑器），无动态路由
- 状态管理: 全局单一 ResumeContext，无多实例概念
- 48个单元测试全通过，TypeScript 0 错误，Vite 构建成功

### 1.3 永久排除项（MVP 边界约束）

- ❌ 账号系统 / 云端同步（纯前端产品定位）
- ❌ 中英文切换模板（仅中文 MVP）
- ❌ 在线协作功能

---

## 二、后续阶段重新梳理

基于 PRD 原始规划与当前完成情况，重新划分后续开发阶段。核心调整原因：Phase 3 的 AI润色和简历导入已提前完成，Phase 2 的两项功能尚未开始，Phase 3 的在线分享链接需要架构决策。

### 阶段总览

| 阶段 | 名称 | 核心目标 | 预估周期 | 前置条件 |
|------|------|---------|---------|---------|
| **Phase 2A** | JSON 导入导出 | 实现简历数据的 JSON 格式迁移与备份 | 3-5 天 | 无（独立模块） |
| **Phase 2B** | 多份简历管理 | 突破单简历限制，支持创建/切换/删除/复制多份简历 | 8-12 天 | Phase 2A 完成（复用 JSON 序列化逻辑） |
| **Phase 3** | 在线分享链接 | 生成可分享的简历预览链接，实现病毒式增长 | 7-10 天 | Phase 2B 完成（需选定简历分享） |
| **Phase 4** | 工程化增强（补充） | PWA 离线可用 + 性能优化 + SEO 基础建设 | 5-7 天 | 可与 Phase 3 并行 |

> **说明**: Phase 2A 和 Phase 2B 拆分的原因——JSON 导入导出是独立功能模块，不依赖数据结构重构，可先行启动；多份简历管理涉及破坏性的 LocalStorage 结构变更和数据迁移，复杂度和风险更高，需要更充裕的开发周期。

---

## 三、Phase 2A — JSON 导入导出

### 3.1 阶段目标

实现简历数据的 JSON 格式导出与导入，支持用户在不同设备/浏览器间迁移简历数据，作为数据备份手段。

### 3.2 任务清单

| # | 任务 | 优先级 | 预估工时 | 交付成果 | 依赖 |
|---|------|--------|---------|---------|------|
| 2A-1 | 定义 JSON Schema 与版本号机制 | P0 | 0.5 天 | `types/resumeJson.ts`，含 `version` 字段 + 类型守卫 | 无 |
| 2A-2 | 实现 JSON 导出功能 | P0 | 1 天 | `utils/jsonExport.ts`，导出为 `.json` 文件下载 | 2A-1 |
| 2A-3 | 实现 JSON 导入功能 + 数据校验 | P0 | 1.5 天 | `utils/jsonImport.ts`，含字段校验 + 版本兼容 + 错误提示 | 2A-1 |
| 2A-4 | 编辑器工具栏增加导入/导出按钮 | P0 | 0.5 天 | `EditorToolbar.tsx` 新增按钮 + 下拉菜单 | 2A-2, 2A-3 |
| 2A-5 | 导入冲突处理（replace/merge） | P1 | 1 天 | 复用现有 `IMPORT_RESUME` Action 的 replace/merge 逻辑 | 2A-3 |
| 2A-6 | 单元测试：JSON 导入导出 | P0 | 0.5 天 | `jsonExport.test.ts` + `jsonImport.test.ts`，覆盖率 ≥ 90% | 2A-2, 2A-3 |

### 3.3 技术设计要点

**JSON Schema 设计**:
```typescript
interface ResumeJsonFile {
  version: string;        // "1.0.0"，后续结构变更时升级
  exportedAt: number;     // 导出时间戳
  resume: Resume;         // 完整 Resume 对象
  meta?: {
    appName: string;      // "auto-resume"
    templateLabel?: string;
  };
}
```

**版本兼容策略**: 导入时检查 `version` 字段，若版本不匹配则执行 migration 函数（预留扩展点），v1.0.0 无需迁移。

**校验规则**: 导入时验证必要字段（basic_info.name、至少一个内容模块非空），字段缺失时给出明确错误提示而非静默丢弃。

### 3.4 交付成果

- `src/types/resumeJson.ts` — JSON Schema 类型定义
- `src/utils/jsonExport.ts` — 导出工具函数
- `src/utils/jsonImport.ts` — 导入工具函数（含校验 + 版本兼容）
- `src/utils/jsonExport.test.ts` + `src/utils/jsonImport.test.ts` — 单元测试
- `EditorToolbar.tsx` 更新 — 导入/导出 UI 入口
- 更新后的单元测试全部通过

### 3.5 风险点

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 导入恶意 JSON 导致 XSS | 高 | 导入数据仅用于 React 渲染（自动转义），不使用 `dangerouslySetInnerHTML`；头像 base64 数据做大小限制 |
| 字段缺失导致渲染崩溃 | 中 | 导入时做防御性补全，缺失字段用默认值填充 |
| 版本升级后旧文件不兼容 | 中 | 预留 migration 函数机制，v1 导入时自动补全新字段 |

---

## 四、Phase 2B — 多份简历管理

### 4.1 阶段目标

突破 MVP 单简历限制，支持用户创建、编辑、切换、复制、删除多份简历，每份简历独立保存，适用于针对不同岗位投递不同版本简历的场景。

### 4.2 任务清单

| # | 任务 | 优先级 | 预估工时 | 交付成果 | 依赖 |
|---|------|--------|---------|---------|------|
| **数据层重构** | | | | | |
| 2B-1 | 设计多简历数据结构 | P0 | 1 天 | `types/resumeStore.ts`，含 `ResumeMeta` + `ResumeCollection` | 无 |
| 2B-2 | 重构 storage.ts 支持多简历 | P0 | 1.5 天 | 新 key `resume-store-v2`，存储 `{ resumes: Record<id, Resume>, activeId: string }` | 2B-1 |
| 2B-3 | 实现数据迁移（v1 → v2） | P0 | 1 天 | `utils/migration.ts`，自动检测旧 key 并迁移，迁移后标记旧 key 为已迁移 | 2B-2 |
| 2B-4 | 重构 ResumeProvider + Reducer | P0 | 2 天 | 新增 Action: `CREATE_RESUME` / `SWITCH_RESUME` / `DELETE_RESUME` / `DUPLICATE_RESUME` / `RENAME_RESUME` | 2B-2 |
| **UI 层** | | | | | |
| 2B-5 | 简历列表页面/抽屉组件 | P0 | 2 天 | `ResumeListPanel.tsx`，展示所有简历卡片（标题 + 模板 + 更新时间 + 评分） | 2B-4 |
| 2B-6 | 创建新简历（空白/从模板/复制现有） | P0 | 1 天 | 创建对话框，支持选择初始模板或复制现有简历 | 2B-5 |
| 2B-7 | 简历切换功能 | P0 | 0.5 天 | 列表点击切换 + 编辑器顶部简历选择器下拉 | 2B-5 |
| 2B-8 | 简历删除 + 确认 | P0 | 0.5 天 | 删除二次确认（至少保留1份） | 2B-5 |
| 2B-9 | 简历复制 | P1 | 0.5 天 | 一键复制简历（含所有内容和设置） | 2B-4 |
| 2B-10 | 简历重命名 | P1 | 0.5 天 | 内联编辑或弹窗重命名 | 2B-5 |
| 2B-11 | 路由更新（支持 `/editor/:resumeId`） | P0 | 1 天 | 动态路由 + 首页简历列表入口 | 2B-7 |
| **测试与回归** | | | | | |
| 2B-12 | 单元测试：migration + storage | P0 | 1 天 | `migration.test.ts` + `storage.v2.test.ts` | 2B-3 |
| 2B-13 | 全功能回归测试 | P0 | 1 天 | 所有现有功能在新数据结构下正常工作 | 全部 2B |

### 4.3 技术设计要点

**新数据结构**:
```typescript
// types/resumeStore.ts
interface ResumeMeta {
  id: string;            // UUID
  title: string;         // 简历名称（用户可编辑，默认 "我的简历"）
  createdAt: number;
  updatedAt: number;
}

interface ResumeCollection {
  version: 2;                       // 数据结构版本号
  resumes: Record<string, Resume>;  // id → Resume（含 meta 字段）
  activeId: string;                 // 当前编辑的简历 ID
}

// Resume 接口扩展（新增 meta 字段）
interface Resume {
  // ... 现有字段不变
  id: string;           // 新增：简历唯一标识
  title: string;        // 复用现有 title 字段作为简历名称
}
```

**数据迁移方案**:
```
启动时检查流程:
1. 读取 resume-store-v2 → 存在则直接加载
2. 不存在 → 读取 resume-draft-v1（旧 key）
   a. 存在 → 迁移为 { resumes: { default: 旧数据 }, activeId: "default" }
   b. 写入 resume-store-v2
   c. 保留 resume-draft-v1 不删除（回退保险），但标记 resume-migrated=true
3. 都不存在 → 初始化默认空简历
```

**Reducer 新增 Action**:
```typescript
| { type: 'CREATE_RESUME'; template?: TemplateId; fromResumeId?: string }
| { type: 'SWITCH_RESUME'; id: string }
| { type: 'DELETE_RESUME'; id: string }
| { type: 'DUPLICATE_RESUME'; id: string }
| { type: 'RENAME_RESUME'; id: string; title: string }
```

**路由变化**:
```
/                  → 首页（新增"我的简历"列表入口）
/editor            → 编辑器（重定向到 activeId 对应的简历）
/editor/:resumeId  → 编辑器（加载指定简历）
```

### 4.4 交付成果

- `src/types/resumeStore.ts` — 多简历数据结构定义
- `src/utils/storage.ts` — 重构为支持多简历的版本
- `src/utils/migration.ts` — v1 → v2 数据迁移逻辑
- `src/store/resumeReducer.ts` — 新增 5 种 Action
- `src/store/ResumeProvider.tsx` — 重构为多简历状态管理
- `src/components/ResumeListPanel.tsx` — 简历列表组件
- `src/components/CreateResumeDialog.tsx` — 创建简历对话框
- `src/components/ResumeSelector.tsx` — 编辑器顶部简历切换器
- 路由更新（`/editor/:resumeId`）
- `migration.test.ts` + `storage.v2.test.ts` — 迁移和存储测试
- 全部单元测试通过 + 手动回归测试报告

### 4.5 依赖关系

```
2B-1 (数据结构设计)
 ├── 2B-2 (storage 重构)
 │    ├── 2B-3 (迁移逻辑)
 │    │    └── 2B-12 (迁移测试)
 │    └── 2B-4 (Provider + Reducer 重构)
 │         ├── 2B-9 (复制功能)
 │         ├── 2B-5 (列表组件)
 │         │    ├── 2B-6 (创建简历)
 │         │    ├── 2B-7 (切换功能)
 │         │    │    └── 2B-11 (路由更新)
 │         │    ├── 2B-8 (删除功能)
 │         │    └── 2B-10 (重命名)
 │         └── 2B-13 (回归测试)
```

### 4.6 风险点

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 数据迁移丢失用户已有简历 | **极高** | 迁移后保留旧 key 不删除；首次加载时备份旧数据到 `resume-draft-v1-backup`；迁移失败时回退到旧 key |
| LocalStorage 容量溢出（5-10MB 限制） | 高 | 多份简历 + 头像 base64 可能超限；头像存储改用 IndexedDB；提供容量检测和告警 |
| Reducer 重构引入回归 Bug | 高 | 现有 24 种 Action 逐个验证；保留单简历的测试用例并适配新结构 |
| 用户在编辑器中切换简历导致未保存数据丢失 | 中 | 切换前检查是否有未保存更改（saveResume 是防抖的，切换时强制同步保存） |
| 路由变化影响 SEO/书签 | 低 | `/editor` 重定向到 `/editor/:activeId`，保持向后兼容 |

---

## 五、Phase 3 — 在线分享链接

### 5.1 阶段目标

生成可分享的简历预览链接，接收者无需登录即可查看简历内容，实现产品病毒式传播增长。

### 5.2 架构决策分析

纯前端 SPA 无法独立实现持久化的分享链接（需要服务端存储数据）。以下是三种可行方案：

| 方案 | 实现方式 | 优点 | 缺点 | 推荐度 |
|------|---------|------|------|--------|
| **A. URL 编码** | 将简历 JSON 压缩后 Base64 编码到 URL 参数中 | 纯前端零后端，无需服务器 | URL 长度限制（~8KB），含头像时必超限 | ⭐⭐ |
| **B. 轻量后端 API** | 部署一个极简 API（Cloudflare Workers / Vercel Edge）存储分享数据，返回短链 | 无长度限制，链接短小可读 | 引入后端依赖，需维护 | ⭐⭐⭐⭐⭐ |
| **C. 第三方 Pastebin 类服务** | 将 JSON 上传到 GitHub Gist /Pastebin 等服务 | 无需自建后端 | 依赖第三方稳定性，隐私风险 | ⭐⭐ |

**推荐方案 B**：使用 Cloudflare Workers + KV 存储，原因：
- 免费额度充足（10万次/天请求，1GB 存储）
- 全球 CDN，访问速度快
- Serverless，无需运维
- 可设置 TTL（分享链接 7/30 天自动过期）
- 与纯前端定位不冲突（前端仍是主体，Worker 仅做数据中转）

### 5.3 任务清单

| # | 任务 | 优先级 | 预估工时 | 交付成果 | 依赖 |
|---|------|--------|---------|---------|------|
| **后端（Cloudflare Worker）** | | | | | |
| 3-1 | Worker 项目搭建 + KV 绑定 | P0 | 0.5 天 | Cloudflare Worker 项目 + wrangler.toml 配置 | 无 |
| 3-2 | 分享数据存储 API（POST /api/share） | P0 | 1 天 | 接收简历 JSON → 生成短 ID → 存入 KV → 返回分享链接 | 3-1 |
| 3-3 | 分享数据读取 API（GET /api/share/:id） | P0 | 0.5 天 | 从 KV 读取 → 返回简历 JSON | 3-1 |
| 3-4 | TTL 过期 + 访问统计 | P1 | 0.5 天 | KV 设置过期时间 + 访问计数 | 3-2 |
| 3-5 | CORS 配置 + 速率限制 | P0 | 0.5 天 | 允许前端域名跨域 + 防滥用 | 3-2 |
| **前端** | | | | | |
| 3-6 | 分享服务封装 | P0 | 1 天 | `services/shareService.ts`，封装上传/获取逻辑 | 3-2, 3-3 |
| 3-7 | 分享页面（只读预览） | P0 | 1.5 天 | `pages/SharePage.tsx`，路由 `/s/:shareId`，只读渲染简历 | 3-6 |
| 3-8 | 生成分享链接 UI | P0 | 1 天 | 编辑器中"分享"按钮 → 上传 → 生成链接 → 复制到剪贴板 | 3-6 |
| 3-9 | 分享链接二维码 | P1 | 0.5 天 | 生成二维码方便手机扫码查看 | 3-8 |
| 3-10 | 分享页面 SEO Meta（OG 标签） | P1 | 0.5 天 | 动态设置 title/description/og:image | 3-7 |
| **测试** | | | | | |
| 3-11 | 分享功能端到端测试 | P0 | 1 天 | 创建分享 → 打开链接 → 验证内容一致 | 全部 3 |

### 5.4 技术设计要点

**分享数据结构**:
```typescript
// 上传到 Worker 的数据（去除头像 base64，改用 URL 或压缩）
interface SharePayload {
  resume: Resume;           // 简历数据（头像字段置空或压缩）
  shareId: string;          // 6位短码（nanoid）
  createdAt: number;
  ttl: 7 * 24 * 60 * 60;   // 7天过期（秒）
}
```

**头像处理策略**: 分享时头像 base64 数据较大，方案：
- 方案1（推荐）：分享时不含头像，分享页面显示占位符
- 方案2：头像压缩到 5KB 以内的 JPEG base64 随链接上传
- 方案3：头像上传到免费图床（不推荐，依赖第三方）

**路由新增**:
```
/s/:shareId  → SharePage（只读简历预览，无编辑功能）
```

### 5.5 交付成果

- `worker/` — Cloudflare Worker 项目（含 API 路由 + KV 配置）
- `src/services/shareService.ts` — 分享服务封装
- `src/pages/SharePage.tsx` — 分享预览页面
- `src/components/ShareDialog.tsx` — 分享对话框（生成链接 + 二维码 + 复制）
- 路由更新（`/s/:shareId`）
- Cloudflare Worker 部署文档
- 端到端测试报告

### 5.6 风险点

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| 引入后端违背"纯前端"定位 | 中 | 文档说明：前端仍是主体，Worker 仅用于分享功能的数据中转；核心编辑功能不依赖后端 |
| 分享链接被滥用（存储垃圾数据） | 中 | 速率限制 + 数据大小限制（< 500KB）+ TTL 自动过期 |
| Cloudflare KV 写入延迟（最终一致性） | 低 | 分享后延迟 1-2 秒再跳转，或返回链接时提示"稍等片刻即可访问" |
| 简历隐私泄露 | 中 | 分享链接使用随机短码（不可枚举）；用户可主动删除分享；文档提示分享 = 公开 |
| 头像数据导致分享链接过大 | 中 | 分享时去除头像或压缩；Worker 设置 payload 大小上限 |

---

## 六、Phase 4 — 工程化增强（补充建议）

### 6.1 阶段目标

在核心功能完善后，补强工程的非功能性维度：离线可用性、加载性能、搜索引擎可发现性，提升用户体验和产品可触达性。

### 6.2 任务清单

| # | 任务 | 优先级 | 预估工时 | 交付成果 | 依赖 |
|---|------|--------|---------|---------|------|
| **PWA 离线支持** | | | | | |
| 4-1 | PWA Manifest + Service Worker | P1 | 1 天 | `manifest.json` + Vite PWA 插件配置，支持安装到桌面 | 无 |
| 4-2 | 离线缓存策略 | P1 | 1 天 | 静态资源 Cache-First，API 请求 Network-First | 4-1 |
| 4-3 | 安装提示 UI | P2 | 0.5 天 | 自定义安装引导弹窗 | 4-1 |
| **性能优化** | | | | | |
| 4-4 | 路由级代码分割（React.lazy） | P1 | 0.5 天 | 首页/编辑器/分享页按需加载 | 无 |
| 4-5 | 大组件懒加载（AI Modal / 导入器） | P2 | 0.5 天 | AIEnhanceModal / ResumeImporter 懒加载 | 4-4 |
| 4-6 | 头像图片优化（IndexedDB 存储） | P1 | 1 天 | 头像从 LocalStorage 迁移到 IndexedDB，释放空间 | Phase 2B |
| 4-7 | 打包体积分析 + 依赖优化 | P2 | 0.5 天 | `vite-bundle-visualizer` 报告 + 按需引入优化 | 无 |
| **SEO 基础** | | | | | |
| 4-8 | 动态 Meta 标签（react-helmet 或原生） | P2 | 0.5 天 | 各页面独立 title/description | 无 |
| 4-9 | sitemap.xml + robots.txt | P2 | 0.5 天 | 静态站点地图生成 | 无 |
| 4-10 | 首页结构化数据（JSON-LD） | P2 | 0.5 天 | WebApplication Schema 标记 | 无 |

### 6.3 交付成果

- PWA 配置文件 + Service Worker
- 代码分割后的构建产物（首屏体积减少 ≥ 30%）
- IndexedDB 头像存储模块
- SEO 元数据配置
- 性能基准报告（Lighthouse 评分对比）

### 6.4 风险点

| 风险 | 影响 | 缓解措施 |
|------|------|---------|
| Service Worker 缓存导致用户看到旧版本 | 中 | 采用 `staleWhileRevalidate` 策略 + 版本更新时主动通知 |
| IndexedDB 兼容性问题 | 低 | 做降级处理，不支持时回退到 LocalStorage |
| 代码分割导致首屏闪烁 | 低 | 添加 Suspense fallback 骨架屏 |

---

## 七、整体时间线与里程碑

### 7.1 甘特图概览

```
Week 1-2  │██░░░░░░░░░░░░░░│ Phase 2A: JSON 导入导出（3-5天）
Week 2-4  │░░██████████░░░░│ Phase 2B: 多份简历管理（8-12天）
Week 4-6  │░░░░░░░░██████░░│ Phase 3: 在线分享链接（7-10天）
Week 5-7  │░░░░░░░░░░░░████│ Phase 4: 工程化增强（5-7天，可并行）
```

### 7.2 里程碑节点

| 里程碑 | 预计时间 | 验收标准 |
|--------|---------|---------|
| M1: JSON 导入导出上线 | 第 1 周末 | 可导出 `.json` 文件，导入后数据完整还原 |
| M2: 多份简历管理上线 | 第 4 周末 | 旧用户数据自动迁移无丢失，可创建/切换/删除多份简历 |
| M3: 在线分享链接上线 | 第 6 周末 | 可生成分享链接，他人打开链接可查看简历预览 |
| M4: 工程化增强完成 | 第 7 周末 | PWA 可离线使用，Lighthouse 性能分 ≥ 85 |

### 7.3 并行策略

- **Phase 2A → Phase 2B**: 串行（2B 复用 2A 的 JSON 序列化逻辑）
- **Phase 3 与 Phase 4**: 可并行（不同模块，无冲突）
- **Phase 4 内部**: PWA / 性能优化 / SEO 三个子模块可并行

---

## 八、补充功能建议

除 PRD 原规划外，基于产品分析提出以下补充建议（按优先级排序）：

| # | 功能建议 | 优先级 | 所属阶段 | 理由 |
|---|---------|--------|---------|------|
| S1 | 简历版本快照（编辑历史回溯） | P2 | Phase 2B 后 | 多简历场景下，用户可能误操作，需要撤销能力；LocalStorage 存最近 5 个快照 |
| S2 | 模板预览增强（缩略图列表） | P1 | Phase 2B | 多简历管理需要直观的模板选择，当前只有文字标签 |
| S3 | 内容评分仪表盘（总览所有简历评分） | P2 | Phase 2B 后 | 多简历管理场景下，快速识别哪份简历需要优化 |
| S4 | 导出格式扩展（DOCX 导出） | P2 | Phase 4 | 部分企业要求 Word 格式简历；可用 docx 库生成 |
| S5 | 键盘快捷键增强（Tab 切换表单字段） | P2 | Phase 4 | 提升表单填写效率，改善重度用户体验 |
| S6 | 国际化基础架构（i18n 框架预留） | P3 | Phase 4 | 虽然当前仅中文，但预留 i18n 框架降低未来扩展成本 |
| S7 | 暗色模式支持 | P3 | Phase 4 | 编辑器长时间使用场景下，暗色模式减轻视觉疲劳 |

---

## 九、质量保障要求

### 9.1 每阶段通用要求

| 维度 | 要求 |
|------|------|
| TypeScript | 0 编译错误，新增代码需有完整类型标注 |
| 单元测试 | 新增功能测试覆盖率 ≥ 80%，全部测试通过 |
| ESLint | 0 error，0 warning |
| 构建 | `npm run build` 成功，产物体积无显著增长（< +15%） |
| 浏览器兼容 | Chrome 90+ / Firefox 88+ / Safari 14+ / Edge 90+ |
| 移动端 | 响应式适配，核心功能在 375px 宽度可用 |

### 9.2 回归测试清单

每个阶段交付前，需验证以下核心流程不受影响：

- [ ] 首页模板预览正常渲染
- [ ] 编辑器所有表单录入正常
- [ ] 5 套模板切换正常
- [ ] 智能排版 4 档调节正常
- [ ] 内容评分实时更新
- [ ] PDF 导出正常（打印预览）
- [ ] LocalStorage 自动保存正常
- [ ] 模块拖拽排序正常
- [ ] 头像上传裁剪正常
- [ ] AI 润色功能正常
- [ ] 简历导入功能正常
- [ ] 快捷键 Ctrl+S/P/E 正常
- [ ] 预览缩放正常
- [ ] 移动端 Tab 切换正常

---

## 十、附录

### 10.1 文件变更影响矩阵

| 文件 | Phase 2A | Phase 2B | Phase 3 | Phase 4 |
|------|---------|---------|---------|---------|
| `types/resume.ts` | 新增 JSON 类型 | 扩展 Resume 接口 | — | — |
| `utils/storage.ts` | — | **重构**（v1→v2） | — | — |
| `store/resumeReducer.ts` | — | **重构**（+5 Action） | — | — |
| `store/ResumeProvider.tsx` | — | **重构** | — | — |
| `App.tsx` | — | 路由更新 | 路由更新 | 路由懒加载 |
| `pages/HomePage.tsx` | — | 新增简历列表入口 | — | SEO Meta |
| `pages/EditorPage.tsx` | 工具栏按钮 | 简历切换器 | 分享按钮 | — |
| `components/EditorToolbar.tsx` | 导入/导出按钮 | 简历选择器 | 分享按钮 | — |
| `services/` | — | — | `shareService.ts` | — |
| `worker/`（新增） | — | — | Cloudflare Worker | — |

### 10.2 技术债清单

| 技术债 | 来源 | 优先级 | 建议处理时机 |
|--------|------|--------|-------------|
| HomePage 文案仍写"3套模板"（实际已5套） | Phase 1 遗留 | P1 | Phase 2B 顺便修复 |
| LocalStorage 无容量检测 | MVP | P1 | Phase 2B（多简历加剧容量问题） |
| AI Service API Key 暴露在前端 | Phase 3 提前完成 | P0 | Phase 3 分享功能时一并用 Worker 代理 AI 请求 |
| 无错误边界（ErrorBoundary） | MVP | P1 | Phase 4 |

---

*本文档将随开发进度持续更新，每个阶段完成后回顾并调整后续计划。*
