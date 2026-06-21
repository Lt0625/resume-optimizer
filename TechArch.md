## 1. Architecture Design

纯前端单页应用（SPA），无后端、无服务器。数据通过浏览器 LocalStorage 持久化。

```mermaid
flowchart TB
    subgraph Frontend
        Route[React Router]
        Pages[页面层：Home / Editor]
        Components[组件层：表单/预览/模板/头像裁剪]
        Store[状态层：ResumeContext + LocalStorage]
        Utils[工具层：规则引擎/自动排版/导出PDF]
        Types[TypeScript 类型]
    end

    Route --> Pages
    Pages --> Components
    Components --> Store
    Components --> Utils
    Store --> Types
    Utils --> Types

    subgraph Storage
        LS[LocalStorage]
    end

    Store -- 读/写 --> LS
```

---

## 2. Technology Stack

| 领域 | 技术选型 | 说明 |
|------|----------|------|
| 构建 | **Vite 5** | 快启动、热更新、零配置 |
| 框架 | **React 19 + TypeScript 5** | 类型安全、组件化 |
| 路由 | **React Router v6** | 仅 2 个页面（/ 和 /editor） |
| 样式 | **Tailwind CSS 3** | 原子化 CSS，配合简历排版灵活调节 |
| 状态 | **React Context + useReducer** | 简历状态集中管理，避免过度工程 |
| 富文本编辑 | **纯 textarea + 数组 bullet** | MVP 阶段不需要富文本编辑器 |
| 头像裁剪 | **react-image-crop** | 轻量、支持 5:7 裁剪框、Canvas 导出 |
| PDF 导出 | **html2pdf.js** 或 `window.print` + CSS 打印样式 | 优先走浏览器原生打印，兼容性好、零字体嵌入问题 |
| 拖拽排序 | **@dnd-kit/core** | 模块顺序调整（教育/工作/项目/技能） |
| 图标 | **lucide-react** | 简洁线性图标 |

**依赖清单（package.json 中实际安装的包）**：

```
react@^18
react-dom@^18
react-router-dom@^6
tailwindcss@^3
typescript@^5
@types/node@^20
@dnd-kit/core@^6
@dnd-kit/sortable@^8
@dnd-kit/utilities@^3
react-image-crop@^11
lucide-react@^0.400
```

Vite + TypeScript + Tailwind 采用 `vite init` 官方模板生成。

---

## 3. Route Definitions

| Route | Page | 说明 |
|-------|------|------|
| `/` | HomePage | 首页：Hero、三步流程、模板卡片、进入编辑器 |
| `/editor` | EditorPage | 编辑器：左侧表单 + 右侧 A4 预览（MVP 仅单份简历） |

**跳转逻辑**：首页点击"立即开始"或模板卡片 → 跳 `/editor`；初始化时从 LocalStorage 载入上次草稿（若无则用默认空模板）。

---

## 4. Project Structure

```
src/
├── main.tsx                 # 入口：挂载 Router + ResumeProvider
├── App.tsx                  # 路由声明
├── index.css                # Tailwind 指令 + 全局样式 + @media print
├──
├── types/
│   └── resume.ts            # 简历类型定义（Resume / Layout / Experience 等）
├──
├── store/
│   └── ResumeContext.tsx    # 简历状态 Context + Reducer + LocalStorage 同步
├──
├── utils/
│   ├── storage.ts           # LocalStorage 读写封装 + 防抖
│   ├── contentScore.ts      # 项目描述评分/优化建议规则引擎
│   ├── autoLayout.ts        # 内容长度→排版参数映射
│   └── pdfExport.ts         # A4 → PDF 导出封装
├──
├── components/
│   ├── AvatarUploader.tsx   # 25mm×35mm头像上传 + 裁剪 + 预览
│   ├── FormSection.tsx      # 分区表单通用容器（标题 + 新增/删除按钮）
│   ├── BasicInfoForm.tsx    # 基本信息
│   ├── EducationForm.tsx    # 教育经历
│   ├── ExperienceForm.tsx   # 工作/实习经历（含评分条）
│   ├── ProjectsForm.tsx     # 项目经历（含评分条）
│   ├── SkillsForm.tsx       # 技能清单
│   ├── ModuleOrderDnd.tsx   # 模块顺序拖拽
│   ├──
│   ├── PreviewArea.tsx      # A4 预览区容器
│   ├── ResumePreview.tsx    # 简历内容渲染（根据模板选择样式）
│   ├── templates/
│   │   ├── ClassicTemplate.tsx
│   │   ├── MinimalTemplate.tsx
│   │   └── CreativeTemplate.tsx
│   ├──
│   ├── Toolbar.tsx          # 编辑器顶栏（模板切换/主题色/头像显示/导出）
│   └── StylePanel.tsx       # 样式面板（主题色/字体/排版挡位）
├──
└── pages/
    ├── HomePage.tsx
    └── EditorPage.tsx
```

---

## 5. Core Type Definitions

```typescript
// src/types/resume.ts

export interface BasicInfo {
  name: string;
  title: string;        // 求职意向 / 职位
  email: string;
  phone: string;
  location: string;
  summary: string;      // 个人简介
  avatar: string;       // base64 dataURL
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  bullets: string[];    // 每条工作成果（用于评分）
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
  tech: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  level: number;        // 1-5
}

export type TemplateId = 'classic' | 'minimal' | 'creative';
export type FontStyle = 'sans' | 'serif';
export type LayoutMode = 'auto' | 'manual';
export type LayoutLevel = 'relaxed' | 'standard' | 'compact' | 'extra-compact';

export interface LayoutConfig {
  fontSize: string;     // e.g. '10.5pt'
  lineHeight: number;   // e.g. 1.45
  sectionGap: string;   // e.g. '0.9em'
  padding: string;      // e.g. '15mm'
}

export interface Layout {
  mode: LayoutMode;
  level: LayoutLevel;
  manual: LayoutConfig;
}

export type ModuleName = 'education' | 'experience' | 'projects' | 'skills';

export interface Resume {
  title: string;
  template: TemplateId;
  themeColor: string;
  fontStyle: FontStyle;
  showAvatar: boolean;
  layout: Layout;
  basic_info: BasicInfo;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  moduleOrder: ModuleName[];
  updatedAt: number;
}

// 评分结果
export interface ContentScore {
  score: number;
  issues: string[];
}
```

---

## 6. State Management Design

**ResumeContext** 负责简历状态集中管理，通过 `useReducer` 触发动作：

```typescript
type ResumeAction =
  | { type: 'UPDATE_BASIC'; field: keyof BasicInfo; value: string }
  | { type: 'SET_AVATAR'; value: string }
  | { type: 'ADD_EDUCATION' }
  | { type: 'UPDATE_EDUCATION'; id: string; field: keyof EducationItem; value: string }
  | { type: 'REMOVE_EDUCATION'; id: string }
  | { type: 'ADD_EXPERIENCE' }
  | { type: 'UPDATE_EXPERIENCE'; id: string; field: keyof ExperienceItem; value: any }
  | { type: 'REMOVE_EXPERIENCE'; id: string }
  | { type: 'ADD_PROJECT' }
  | { type: 'UPDATE_PROJECT'; id: string; field: keyof ProjectItem; value: any }
  | { type: 'REMOVE_PROJECT'; id: string }
  | { type: 'ADD_SKILL' }
  | { type: 'UPDATE_SKILL'; id: string; field: keyof SkillItem; value: any }
  | { type: 'REMOVE_SKILL'; id: string }
  | { type: 'SET_TEMPLATE'; template: TemplateId }
  | { type: 'SET_THEME_COLOR'; color: string }
  | { type: 'SET_FONT_STYLE'; style: FontStyle }
  | { type: 'TOGGLE_AVATAR' }
  | { type: 'SET_LAYOUT_MODE'; mode: LayoutMode }
  | { type: 'SET_LAYOUT_LEVEL'; level: LayoutLevel }
  | { type: 'SET_LAYOUT_MANUAL'; config: LayoutConfig }
  | { type: 'REORDER_MODULES'; order: ModuleName[] }
  | { type: 'RESET' }
  | { type: 'LOAD'; resume: Resume };
```

**LocalStorage 同步**：通过 `useEffect` 监听 resume 变化，使用 500ms 防抖后写入 LocalStorage（key: `resume-draft-v1`）。

---

## 7. Template Architecture（3 套模板）

所有模板共享同一个**数据结构**，通过 CSS 类+变量差异来区分样式。模板组件接收 `resume` 为 prop，内部决定标题样式、分割线、颜色、头像布局。

```typescript
// 组件在 ResumePreview 中根据 resume.template 切换渲染
function ResumePreview({ resume }: { resume: Resume }) {
  const layout = computeLayout(resume);       // utils/autoLayout
  const Templates = {
    classic: ClassicTemplate,
    minimal: MinimalTemplate,
    creative: CreativeTemplate,
  };
  const Template = Templates[resume.template];

  return (
    <div className="a4-paper" style={layout.toCSSVars(resume)}>
      <Template resume={resume} />
    </div>
  );
}
```

**模板视觉差异**：

| 模板 | 主色 | 标题风格 | 布局 | 适用人群 |
|------|------|---------|------|---------|
| classic | `#1e40af` 深蓝 | 粗体 + 下划线分隔 | 左对齐，模块间加粗分隔线 | 传统行业、财务、法律 |
| minimal | `#334155` 石板灰 | 轻量字重 + 留白 | 居中对称，极简卡片 | 设计、产品、运营 |
| creative | `#059669` 翠绿 + `#f97316` 橙 | 彩色标签 + 斜体字 | 技能区彩色标签，项目高亮 | 技术、创意、市场 |

---

## 8. Content Score Engine（规则引擎）

纯前端规则，无网络依赖：

```
输入：一段描述文本（string）
输出：{ score: 0-100, issues: string[] }

评分规则：
  • 未以强动词开头（主导/独立设计/负责/搭建/实现/优化/重构/推动/协调/引入/设计并开发/统筹/落地） → -25
  • 不含任何数字 → -30
  • 含"负责/参与/协助"弱动词 → -15
  • 文本长度 < 15 字 → -20
  • 文本长度 > 120 字 → -10

基础分：100 → 以上扣分累加
```

---

## 9. Auto Layout Engine（自动排版）

```
输入：Resume 对象
计算：汇总所有文本长度 = summary + education.desc + experience.bullets + projects.description + skills.name
输出：LayoutConfig（fontSize, lineHeight, sectionGap, padding）

分档：
  • < 600 字 → relaxed（12pt / 1.6 / 1.2em / 18mm）
  • 600-1500 → standard（10.5pt / 1.45 / 0.9em / 15mm）
  • 1500-2500 → compact（9.5pt / 1.35 / 0.7em / 12mm）
  • > 2500 → extra-compact（9pt / 1.25 / 0.5em / 10mm）+ 精简提示
```

---

## 10. PDF Export Strategy

使用 `window.print()` + CSS `@media print`：

```css
/* src/index.css —— 打印样式 */
@media print {
  @page { size: A4; margin: 0; }
  body { margin: 0; padding: 0; background: white; }
  .no-print { display: none !important; }   /* 隐藏工具栏/表单区 */
  .a4-paper {
    width: 210mm;
    height: 297mm;
    margin: 0;
    padding: var(--page-padding, 15mm);
    box-shadow: none;
    break-inside: avoid;
  }
}
```

**导出流程**：点击「导出 PDF」→ `window.print()` → 用户在浏览器打印对话框选「另存为 PDF」。好处：字体由浏览器处理，无中文乱码风险，零额外依赖。

---

## 11. Build & Dev Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  }
}
```

输出静态站点到 `dist/`，可部署到任何静态托管（GitHub Pages / Vercel / Netlify / 本地直接打开）。

---

## 12. Implementation Priority（实现顺序）

1. 项目初始化 + Vite + Tailwind 配置
2. 类型定义 + Context/Reducer
3. LocalStorage 读写工具
4. 规则引擎 + 自动排版工具
5. 编辑器左栏：基本信息 + 头像 + 4 个模块表单 + 评分条
6. 编辑器右栏：A4 预览 + 3 套模板
7. 顶栏工具栏：模板/主题色/头像开关/排版切换/导出
8. PDF 打印样式
9. 首页
10. 整合测试 + 移动端适配
