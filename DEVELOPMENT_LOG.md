# 项目开发记录

> 生成时间: 2026年6月22日
> 基于文档: PRD.md / TechArch.md / 项目功能梳理与改进计划.md / 后续功能开发建议.md

---

## 一、AI 润色功能代码审查 (2026-06-22)

对 `aiService.ts`、`AIEnhanceModal.tsx`、`contentScore.ts`、`BulletWithScore.tsx` 进行了全面审查，发现并修复以下问题：

| 严重度 | 文件 | 问题 | 修复 |
|--------|------|------|------|
| P0 | `contentScore.ts` | `负责` 同时出现在 STRONG_VERBS 和 WEAK_VERBS 中 | 从 STRONG_VERBS 移除 `负责`，WEAK_VERBS 追加 `配合` |
| P1 | `aiService.ts` | `max_tokens: 800` 可能截断 JSON 响应 | 提升到 `1500` |
| P1 | `aiService.ts` | JSON 正则 `\{[\s\S]*\}` 贪婪匹配 | 改为非贪婪 |
| P1 | `aiService.ts` | Prompt 编号因 `levelStr` 动态插入而混乱 | `levelStr` 不再带编号，作为补充说明 |
| P1 | `aiService.ts` + `AIEnhanceModal.tsx` | API 请求无取消机制 | 添加 `AbortController` + `AbortSignal` |
| P1 | `AIEnhanceModal.tsx` | 行业/职级选择每次重置 | 模块级变量记忆上次选择 |
| P2 | `aiService.ts` | `extractSuggestions` 分割逻辑粗糙 | 改进正则匹配模式 |

---

## 二、Phase 1 功能开发 (2026-06-22)

基于文档中定义的 Phase 1 开发路线，完成了以下 8 项功能：

### 2.1 Toast 通知系统
- **文件**: `src/components/Toast.tsx`（新建）
- **说明**: 创建 Toast Context Provider，支持 success/error/info 三种类型，3 秒自动消失
- **集成**: `main.tsx` 挂载 ToastProvider，`EditorToolbar.tsx` 接入打印/导出/清空/导入操作反馈

### 2.2 表单验证
- **文件**: `src/utils/validation.ts`（新建）、`src/components/BasicInfoForm.tsx`（重写）
- **说明**: 姓名必填+红框提示、邮箱格式校验、手机号格式校验、onChange + onBlur 双重触发

### 2.3 头像文件大小检测
- **文件**: `src/components/AvatarUploader.tsx`
- **说明**: 超过 100KB 显示琥珀色警告条，仍允许上传

### 2.4 新手引导 Onboarding
- **文件**: `src/components/OnboardingModal.tsx`（新建）
- **说明**: 4 步引导流程（填写→AI 润色→模板样式→导出），首次访问自动弹出，localStorage 记忆

### 2.5 更多模板 +2 套
- **文件**: `src/components/Templates.tsx`、`src/types/resume.ts`、`src/pages/HomePage.tsx`
- **说明**: 新增"技术·蓝"（双栏+技能侧栏）和"睿智·高管"（成果导向大标题）2 套模板，TemplateId 扩展为 5 种

### 2.6 快捷键支持
- **文件**: `src/pages/EditorPage.tsx`
- **说明**: Ctrl+S 保存、Ctrl+P 打印、Ctrl+E 导出 PDF，仅在非输入框元素时生效

### 2.7 预览缩放控制
- **文件**: `src/pages/EditorPage.tsx`
- **说明**: 50%-200% 范围滑杆，CSS `transform: scale()` 实现，ZoomIn/ZoomOut 按钮

### 2.8 响应式布局优化
- **文件**: `src/pages/EditorPage.tsx`
- **说明**: 移动端 Tab 切换（填写信息/预览简历），lg 断点以上双栏布局，微调间距

### 2.9 CSS 动画
- **文件**: `src/index.css`
- **说明**: 添加 `@keyframes slide-in` 动画用于 Toast 通知

---

## 三、Bug 修复记录 (2026-06-22)

在开发过程中发现并修复的自身引入的错误：

| # | 严重度 | 文件 | Bug | 修复 |
|---|--------|------|-----|------|
| 1 | P0 | `aiService.ts` L194 | `levelStr` 替换遗留悬空语句，导致模块解析失败 | 删除无效行 |
| 2 | P0 | `ResumePreview.tsx` | 新模板未加入 switch 分支和 import，选择后只渲染默认模板 | 加入 import 和 case 分支 |
| 3 | P0 | `Toast.tsx` | className 表达式与 rolldown 构建不兼容，Vite build 失败 | 重写表达式 |
| 4 | Warning | `AIEnhanceModal.tsx` | PowerShell 写入时注入 UTF-8 BOM | 清除 BOM |

---

## 四、验证状态 (2026-06-22 21:30)

| 检查项 | 状态 |
|--------|------|
| TypeScript 编译 (`tsc --noEmit`) | ✅ 0 errors |
| 单元测试 (`vitest run`) | ✅ 48/48 passed |
| Vite 生产构建 (`vite build`) | ✅ 成功 |

---

## 五、文件变更清单

### 新建文件
- `src/components/Toast.tsx`
- `src/components/OnboardingModal.tsx`
- `src/utils/validation.ts`

### 修改文件
- `src/services/aiService.ts`
- `src/components/AIEnhanceModal.tsx`
- `src/components/EditorToolbar.tsx`
- `src/components/BasicInfoForm.tsx`
- `src/components/AvatarUploader.tsx`
- `src/components/Templates.tsx`
- `src/components/ResumePreview.tsx`
- `src/pages/EditorPage.tsx`
- `src/pages/HomePage.tsx`
- `src/utils/contentScore.ts`
- `src/types/resume.ts`
- `src/main.tsx`
- `src/index.css`