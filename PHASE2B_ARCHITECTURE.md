# Phase 2B「多份简历管理」系统架构设计 + 任务分解

> 架构师：高见远（Bob）  
> 日期：2026-06-23

> 项目路径：`C:/Users/lt/Desktop/规划简历优化网页开发/resume-app`  
> 文档路径：`C:/Users/lt/Desktop/规划简历优化网页开发/PHASE2B_ARCHITECTURE.md`

---

## 目录

- [Part A: 系统设计](#part-a-系统设计)
  - [1. 实现方案](#1-实现方案)
  - [2. 文件列表](#2-文件列表)
  - [3. 数据结构和接口（类图）](#3-数据结构和接口类图)
  - [4. 程序调用流程（时序图）](#4-程序调用流程时序图)
  - [5. 待明确事项](#5-待明确事项)
- [Part B: 任务分解](#part-b-任务分解)
  - [6. 依赖包列表](#6-依赖包列表)
  - [7. 任务列表](#7-任务列表)
  - [8. 共享知识（跨文件约定）](#8-共享知识跨文件约定)
  - [9. 任务依赖图](#9-任务依赖图)

---

# Part A: 系统设计

## 1. 实现方案

### 1.1 核心架构决策：状态管理从单简历到多简历

**现状分析**：

当前架构以单个 `Resume` 对象为 Reducer state：

```
ResumeProvider
  └─ useReducer(resumeReducer, defaultResume)
       └─ state: Resume (单个简历)
       └─ dispatch: 24 种 Action 操作该简历
  └─ useEffect → saveResume(resume) → localStorage['resume-draft-v1']
  └─ Context value: { resume, dispatch }
       └─ 13 个组件通过 useResume() 消费
```

**目标架构**：

将 Reducer state 从 `Resume` 升级为 `ResumeCollection`（含多份简历 + activeId），同时**保持 Context 对外接口对现有组件透明**：

```
ResumeProvider
  └─ useReducer(resumeReducer, defaultCollection)
       └─ state: ResumeCollection { version, resumes: Record<id, Resume>, activeId }
       └─ dispatch: 24 种现有 Action (操作 activeId 对应的简历) + 5 种新增 Action (集合管理)
  └─ useEffect → saveCollection(collection) → localStorage['resume-store-v2']
  └─ Context value: { resume, collection, dispatch }
       └─ resume = collection.resumes[collection.activeId]  (派生属性，保持向后兼容)
       └─ collection (新增，供管理 UI 使用)
       └─ dispatch (同一 dispatch，兼容所有 Action)
```

**关键设计原则**：

| 原则 | 说明 |
|------|------|
| **向后兼容** | 现有 24 种 Action 的行为不变，只是操作对象从"唯一简历"变为"activeId 对应的简历" |
| **最小变更** | 13 个消费组件中，10 个**零修改**，仅 3 个需要适配（HomePage/EditorPage/EditorToolbar） |
| **派生属性** | Context 仍暴露 `resume`（从 collection 派生），现有组件代码无需感知多简历结构 |
| **单一 Reducer** | 不拆分多个 Reducer，所有 Action 在一个 `resumeReducer` 中处理，避免多 Reducer 协调复杂度 |

### 1.2 Context/Provider 结构决策

**不拆分 Context**。理由：

1. 简历内容编辑（24 种 Action）和简历集合管理（5 种新 Action）共享同一个 dispatch，拆分会导致两个 dispatch 需要协调
2. 现有 10 个组件只需 `{ resume, dispatch }`，如果拆分为两个 Context，这些组件需要同时消费两个 Context
3. 单个 Context 的性能开销在当前规模（5-20 份简历）下可忽略

**Context value 接口变化**：

```typescript
// 变更前
interface ResumeContextValue {
  resume: Resume;
  dispatch: React.Dispatch<ResumeAction>;
}

// 变更后（仅新增 collection 字段）
interface ResumeContextValue {
  resume: Resume;                    // 派生：collection.resumes[collection.activeId]
  collection: ResumeCollection;      // 新增：完整集合，供管理 UI 使用
  dispatch: React.Dispatch<ResumeAction>;  // 同一 dispatch，支持全部 29 种 Action
}
```

**组件影响清单**（13 个 `useResume()` 消费者）：

| 组件 | 使用方式 | 是否需改 | 改动说明 |
|------|----------|----------|----------|
| BasicInfoForm | `{ resume, dispatch }` | ❌ 不改 | resume 仍是 active 简历 |
| EducationForm | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| ExperienceForm | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| ProjectsForm | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| SkillsForm | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| ModuleOrderDnd | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| StylePanel | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| ResumePreview | `{ resume }` | ❌ 不改 | 同上 |
| AvatarUploader | `{ resume, dispatch }` | ❌ 不改 | 同上 |
| EditorPage | `{ dispatch }` | ✅ 改 | 新增 URL param 处理 + 嵌入 ResumeSwitcher |
| EditorToolbar | `{ dispatch }` | ✅ 改 | 新增 ResumeSwitcher 下拉 |
| HomePage | `{ resume, dispatch }` | ✅ 改 | 新增"我的简历"列表入口 + 修复"3套"文案 |

### 1.3 ID 生成方案

**不引入新依赖**（nanoid/uuid），继续使用现有 `newId()` 函数：

```typescript
// 现有函数（无需修改）
export function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
```

- 简历 ID：`newId('resume')` → 如 `resume-1751234567890-a3b7k`
- 条目 ID：保持现有 `newId('edu')` / `newId('exp')` / `newId('prj')` / `newId('sk')`
- 复制简历时重新生成所有条目 ID，避免跨简历 ID 冲突

### 1.4 存储容量检测方案

新增 `checkStorageCapacity()` 工具函数，在保存时检测 LocalStorage 剩余空间，超阈值时通过 Toast 告警：

```typescript
export function checkStorageCapacity(): { ok: boolean; used: number; total: number; percent: number } {
  // localStorage 总配额约 5-10MB，通过计算已用空间占比预警
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) total += (localStorage.getItem(key)?.length ?? 0) + key.length;
  }
  const percent = (total / (5 * 1024 * 1024)) * 100; // 以 5MB 为阈值
  return { ok: percent < 85, used: total, total: 5 * 1024 * 1024, percent: Math.round(percent) };
}
```

### 1.5 发现的既有问题（技术债）

| 问题 | 位置 | 严重度 | 处理方式 |
|------|------|--------|----------|
| `main.tsx` 使用 `ToastProvider` 但未 import | `src/main.tsx:11` | 高（编译报错） | Phase 2B 修复：补充 import |
| HomePage 文案"3套模板"实际已 5 套 | `src/pages/HomePage.tsx:94` | 低 | Phase 2B 修复 |
| `ResumePreview` 模板 switch 缺少 `tech-blue` 和 `executive` 分支 | `src/components/ResumePreview.tsx:19-29` | 中 | 标记为技术债，本次不修（超出 2B 范围） |

---

## 2. 文件列表

### 2.1 新建文件（7 个）

| 文件路径 | 说明 |
|----------|------|
| `types/resumeStore.ts` | 多简历数据结构：`ResumeMeta`、`ResumeCollection` |
| `utils/migration.ts` | v1 → v2 数据迁移逻辑 |
| `utils/migration.test.ts` | 迁移逻辑单元测试 |
| `utils/storage.v2.test.ts` | v2 存储层单元测试 |
| `components/ResumeListPanel.tsx` | 简历列表抽屉/面板组件 |
| `components/CreateResumeDialog.tsx` | 创建简历对话框（空白/模板/复制） |
| `components/ResumeSwitcher.tsx` | 编辑器顶部简历切换下拉选择器 |

### 2.2 修改文件（11 个）

| 文件路径 | 改动范围 |
|----------|----------|
| `types/resume.ts` | `Resume` 接口新增 `id: string` 和 `createdAt: number` 字段 |
| `utils/defaultResume.ts` | `defaultResume` 补充 `id`/`createdAt`；新增 `createBlankResume()`、`duplicateResume()` 工厂函数；新增 `defaultCollection` |
| `utils/storage.ts` | 新增 `loadCollection()`/`saveCollection()`/`clearCollection()`/`checkStorageCapacity()`；保留 `loadResume()` 供迁移使用 |
| `store/resumeReducer.ts` | State 类型从 `Resume` 改为 `ResumeCollection`；24 种现有 Action 改为操作 `state.resumes[state.activeId]`；新增 5 种 Action |
| `store/ResumeContext.ts` | `ResumeContextValue` 新增 `collection` 字段 |
| `store/ResumeProvider.tsx` | 初始化从 `loadResume` 改为 `loadCollection`；派生 `resume` 从 collection；保存改为 `saveCollection` |
| `store/useResume.ts` | 无代码变更（仅类型传导，需确认编译通过） |
| `App.tsx` | 新增动态路由 `/editor/:resumeId`；`/editor` 重定向到 activeId |
| `pages/EditorPage.tsx` | 新增 `useParams` 读取 `resumeId`；mount/URL 变化时 dispatch `SWITCH_RESUME`；嵌入 `ResumeSwitcher` |
| `pages/HomePage.tsx` | 新增"我的简历"列表入口卡片；修复"3套模板"→"5套模板" |
| `components/EditorToolbar.tsx` | 嵌入 `ResumeSwitcher` 下拉组件 |
| `utils/storage.test.ts` | 适配 v2 结构（保留 v1 函数测试，不影响现有断言） |
| `src/main.tsx` | 修复缺失的 `ToastProvider` import |

---

## 3. 数据结构和接口（类图）

```mermaid
classDiagram
    class Resume {
        +id: string
        +title: string
        +template: TemplateId
        +themeColor: string
        +fontStyle: FontStyle
        +showAvatar: boolean
        +avatarShape: AvatarShape
        +layout: Layout
        +basic_info: BasicInfo
        +education: EducationItem[]
        +experience: ExperienceItem[]
        +projects: ProjectItem[]
        +skills: SkillItem[]
        +moduleOrder: ModuleName[]
        +createdAt: number
        +updatedAt: number
    }

    class ResumeMeta {
        +id: string
        +title: string
        +createdAt: number
        +updatedAt: number
    }

    class ResumeCollection {
        +version: number
        +resumes: Record~string, Resume~
        +activeId: string
    }

    class ResumeAction {
        <<union type>>
        UPDATE_BASIC
        ADD_EDUCATION
        UPDATE_EDUCATION
        REMOVE_EDUCATION
        ADD_EXPERIENCE
        UPDATE_EXPERIENCE
        REMOVE_EXPERIENCE
        ADD_PROJECT
        UPDATE_PROJECT
        REMOVE_PROJECT
        ADD_SKILL
        UPDATE_SKILL
        REMOVE_SKILL
        SET_TEMPLATE
        SET_THEME_COLOR
        SET_FONT_STYLE
        TOGGLE_AVATAR
        SET_AVATAR_SHAPE
        SET_LAYOUT_MODE
        SET_LAYOUT_LEVEL
        SET_LAYOUT_MANUAL
        REORDER_MODULES
        IMPORT_RESUME
        RESET
        CREATE_RESUME
        SWITCH_RESUME
        DELETE_RESUME
        DUPLICATE_RESUME
        RENAME_RESUME
    }

    class resumeReducer {
        +resumeReducer(state: ResumeCollection, action: ResumeAction) ResumeCollection
    }

    class ResumeContextValue {
        +resume: Resume
        +collection: ResumeCollection
        +dispatch: Dispatch~ResumeAction~
    }

    class ResumeProvider {
        +ResumeProvider(children: ReactNode) JSX.Element
    }

    class StorageService {
        +loadCollection(fallback: ResumeCollection) ResumeCollection
        +saveCollection(collection: ResumeCollection, debounceMs?: number) void
        +clearCollection() void
        +loadResume(fallback: Resume) Resume
        +checkStorageCapacity() StorageCapacity
    }

    class MigrationService {
        +needsMigration() boolean
        +migrateV1ToV2() ResumeCollection
    }

    class ResumeListPanel {
        +ResumeListPanel(props) JSX.Element
    }

    class CreateResumeDialog {
        +CreateResumeDialog(props) JSX.Element
    }

    class ResumeSwitcher {
        +ResumeSwitcher() JSX.Element
    }

    ResumeCollection "1" *-- "many" Resume : resumes
    Resume ..> ResumeMeta : toMeta() derives
    resumeReducer ..> ResumeCollection : operates on
    resumeReducer ..> ResumeAction : handles
    ResumeProvider ..> ResumeContextValue : provides
    ResumeProvider ..> resumeReducer : uses
    ResumeProvider ..> StorageService : load/save
    StorageService ..> MigrationService : delegates on miss
    MigrationService ..> ResumeCollection : produces
    ResumeListPanel ..> ResumeContextValue : consumes collection
    CreateResumeDialog ..> ResumeContextValue : consumes dispatch
    ResumeSwitcher ..> ResumeContextValue : consumes collection + dispatch
```

### 3.1 核心类型定义

```typescript
// ============ types/resume.ts（修改：Resume 新增字段）============

export interface Resume {
  id: string;               // 新增：简历唯一标识
  title: string;
  template: TemplateId;
  themeColor: string;
  fontStyle: FontStyle;
  showAvatar: boolean;
  avatarShape: AvatarShape;
  layout: Layout;
  basic_info: BasicInfo;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  moduleOrder: ModuleName[];
  createdAt: number;        // 新增：创建时间戳
  updatedAt: number;
}

// ============ types/resumeStore.ts（新建）============

export interface ResumeMeta {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
}

export interface ResumeCollection {
  version: 2;
  resumes: Record<string, Resume>;
  activeId: string;
}

/** 从 Resume 提取元信息（列表展示用） */
export function toMeta(resume: Resume): ResumeMeta {
  return {
    id: resume.id,
    title: resume.title,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
}

// ============ store/resumeReducer.ts（修改：Action 类型扩展）============

type ResumeAction =
  // === 现有 24 种 Action（签名不变）===
  | { type: 'UPDATE_BASIC'; field: keyof Resume['basic_info']; value: string }
  | { type: 'ADD_EDUCATION' }
  // ... (其余 22 种保持不变) ...
  | { type: 'RESET' }
  // === 新增 5 种 Action ===
  | { type: 'CREATE_RESUME'; title?: string; template?: TemplateId; fromResumeId?: string }
  | { type: 'SWITCH_RESUME'; id: string }
  | { type: 'DELETE_RESUME'; id: string }
  | { type: 'DUPLICATE_RESUME'; id: string }
  | { type: 'RENAME_RESUME'; id: string; title: string };

// ============ store/ResumeContext.ts（修改：新增 collection）============

export interface ResumeContextValue {
  resume: Resume;                    // 派生：activeId 对应的简历
  collection: ResumeCollection;      // 新增：完整集合
  dispatch: React.Dispatch<ResumeAction>;
}

// ============ utils/storage.ts（新增函数签名）============

const STORAGE_KEY_V2 = 'resume-store-v2';
const STORAGE_KEY_V1 = 'resume-draft-v1';

export function loadCollection(fallback: ResumeCollection): ResumeCollection;
export function saveCollection(collection: ResumeCollection, debounceMs?: number): void;
export function clearCollection(): void;
export function checkStorageCapacity(): { ok: boolean; used: number; total: number; percent: number };

// ============ utils/migration.ts（新建）============

export function needsMigration(): boolean;
export function migrateV1ToV2(): ResumeCollection | null;

// ============ utils/defaultResume.ts（新增工厂函数）============

export const DEFAULT_RESUME_ID = 'resume-default';
export const defaultCollection: ResumeCollection;

export function createBlankResume(template?: TemplateId, title?: string): Resume;
export function duplicateResume(source: Resume): Resume;
```

---

## 4. 程序调用流程（时序图）

### 4.1 应用启动 + 数据迁移流程

```mermaid
sequenceDiagram
    participant App as App.tsx
    participant Provider as ResumeProvider
    participant Storage as storage.ts
    participant Migration as migration.ts
    participant LS as LocalStorage
    participant Reducer as resumeReducer

    App->>Provider: 挂载 ResumeProvider
    Provider->>Storage: loadCollection(defaultCollection)
    Storage->>LS: getItem('resume-store-v2')
    
    alt v2 数据存在
        LS-->>Storage: JSON string
        Storage->>Storage: JSON.parse + 合并 fallback
        Storage-->>Provider: ResumeCollection
    else v2 不存在
        Storage->>Migration: needsMigration()
        Migration->>LS: getItem('resume-migrated')
        Migration->>LS: getItem('resume-draft-v1')
        
        alt v1 数据存在且未迁移
            LS-->>Migration: v1 JSON string
            Migration->>Migration: migrateV1ToV2()
            Note over Migration: 生成 resume ID<br/>包装为 ResumeCollection
            Migration-->>Storage: ResumeCollection
            Storage->>LS: setItem('resume-store-v2', JSON)
            Storage->>LS: setItem('resume-migrated', 'true')
            Note over LS: 保留 resume-draft-v1 不删除（回退保险）
            Storage-->>Provider: ResumeCollection
        else v1 不存在（全新用户）
            Storage-->>Provider: defaultCollection
        end
    end
    
    Provider->>Reducer: useReducer(resumeReducer, collection)
    Reducer-->>Provider: [collection, dispatch]
    Provider->>Provider: const resume = collection.resumes[collection.activeId]
    Provider-->>App: Context { resume, collection, dispatch }
    
    Note over Provider,Storage: collection 变化时触发自动保存
    Provider->>Storage: saveCollection(collection) [debounce 500ms]
    Storage->>LS: setItem('resume-store-v2', JSON)
```

### 4.2 创建新简历流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Dialog as CreateResumeDialog
    participant Ctx as ResumeContext
    participant Reducer as resumeReducer
    participant Provider as ResumeProvider
    participant Storage as storage.ts

    User->>Dialog: 选择创建方式（空白/模板/复制）
    
    alt 空白简历
        Dialog->>Ctx: dispatch({ type: 'CREATE_RESUME' })
    else 从模板创建
        Dialog->>Ctx: dispatch({ type: 'CREATE_RESUME', template: 'tech-blue' })
    else 复制现有简历
        Dialog->>Ctx: dispatch({ type: 'CREATE_RESUME', fromResumeId: 'resume-xxx' })
    end
    
    Ctx->>Reducer: resumeReducer(state, action)
    
    alt CREATE_RESUME (空白/模板)
        Reducer->>Reducer: createBlankResume(template, title)
        Note over Reducer: 生成新 resume 对象<br/>含 id, createdAt
        Reducer->>Reducer: state.resumes[newId] = newResume
        Reducer->>Reducer: state.activeId = newId
    else CREATE_RESUME (复制)
        Reducer->>Reducer: duplicateResume(state.resumes[fromResumeId])
        Note over Reducer: 深拷贝 + 重新生成所有条目 ID<br/>title 加 "(副本)" 后缀
        Reducer->>Reducer: state.resumes[newId] = duplicatedResume
        Reducer->>Reducer: state.activeId = newId
    end
    
    Reducer-->>Ctx: newCollection (state 不可变更新)
    Ctx-->>Provider: 触发 re-render
    Provider->>Provider: resume = collection.resumes[collection.activeId]
    Provider->>Storage: saveCollection(collection) [debounce]
    
    Note over Dialog: 可选：导航到 /editor/:newId
    Dialog->>Dialog: navigate(`/editor/${newId}`)
```

### 4.3 切换简历流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Switcher as ResumeSwitcher / ListPanel
    participant Ctx as ResumeContext
    participant Reducer as resumeReducer
    participant Provider as ResumeProvider
    participant Storage as storage.ts
    participant Router as React Router

    User->>Switcher: 点击目标简历卡片/选项
    
    alt 从列表面板切换
        Switcher->>Switcher: navigate(`/editor/${targetId}`)
        Switcher->>Ctx: dispatch({ type: 'SWITCH_RESUME', id: targetId })
    else 从工具栏下拉切换
        Switcher->>Ctx: dispatch({ type: 'SWITCH_RESUME', id: targetId })
        Switcher->>Switcher: navigate(`/editor/${targetId}`)
    end
    
    Ctx->>Reducer: resumeReducer(state, { type: 'SWITCH_RESUME', id })
    Reducer->>Reducer: 验证 id 存在于 state.resumes
    Reducer->>Reducer: state.activeId = id
    Reducer-->>Ctx: newCollection (仅 activeId 变化)
    
    Note over Ctx: resume 派生值更新为新 active 简历
    Ctx-->>Provider: 触发 re-render
    Provider->>Provider: resume = collection.resumes[newActiveId]
    
    Note over Provider: 所有消费 resume 的组件<br/>自动渲染新简历内容
    
    Provider->>Storage: saveCollection(collection) [debounce]
    
    Note over Router: URL 同步更新为 /editor/:targetId
```

### 4.4 删除简历流程

```mermaid
sequenceDiagram
    participant User as 用户
    participant Panel as ResumeListPanel
    participant Ctx as ResumeContext
    participant Reducer as resumeReducer
    participant Provider as ResumeProvider

    User->>Panel: 点击删除按钮
    Panel->>Panel: 检查 collection.resumes 数量
    
    alt 仅剩 1 份简历
        Panel->>Panel: showToast('至少保留一份简历', 'error')
        Note over Panel: 阻止删除
    else 多份简历
        Panel->>Panel: 显示二次确认对话框
        User->>Panel: 确认删除
        Panel->>Ctx: dispatch({ type: 'DELETE_RESUME', id: targetId })
        
        Ctx->>Reducer: resumeReducer(state, { type: 'DELETE_RESUME', id })
        Reducer->>Reducer: delete state.resumes[id]
        
        alt 删除的是 activeId
            Reducer->>Reducer: 选择新的 activeId
            Note over Reducer: 优先选最近 updated 的简历<br/>fallback: Object.keys(resumes)[0]
            Reducer->>Reducer: state.activeId = newActiveId
        end
        
        Reducer-->>Ctx: newCollection
        Ctx-->>Provider: 触发 re-render
        Provider->>Provider: resume = collection.resumes[newActiveId]
        
        Note over Panel: 若删除的是当前编辑简历<br/>导航到 /editor/:newActiveId
        Panel->>Panel: navigate(`/editor/${newActiveId}`)
    end
```

### 4.5 编辑简历内容流程（验证现有 24 种 Action 兼容性）

```mermaid
sequenceDiagram
    participant User as 用户
    participant Form as BasicInfoForm (示例)
    participant Ctx as ResumeContext
    participant Reducer as resumeReducer
    participant Provider as ResumeProvider
    participant Storage as storage.ts

    User->>Form: 修改姓名输入框
    Form->>Ctx: dispatch({ type: 'UPDATE_BASIC', field: 'name', value: '李四' })
    
    Ctx->>Reducer: resumeReducer(state, action)
    
    Note over Reducer: 关键变化：操作对象从 state 变为 state.resumes[state.activeId]
    Reducer->>Reducer: const active = state.resumes[state.activeId]
    Reducer->>Reducer: const updated = { ...active, basic_info: { ...active.basic_info, name: '李四' } }
    Reducer->>Reducer: const resumes = { ...state.resumes, [state.activeId]: updated }
    Reducer-->>Ctx: { ...state, resumes, version: 2 }
    
    Ctx-->>Provider: 触发 re-render
    Provider->>Provider: resume = collection.resumes[collection.activeId]
    Note over Provider: resume.basic_info.name === '李四' ✓
    
    Provider->>Storage: saveCollection(collection) [debounce 500ms]
    Storage->>Storage: JSON.stringify(collection)
    Storage->>Storage: checkStorageCapacity()
    alt 容量不足
        Storage-->>Provider: 容量告警
        Provider->>Provider: showToast('存储空间不足', 'error')
    end
```

---

## 5. 待明确事项

| # | 问题 | 当前假设 | 需确认方 |
|---|------|----------|----------|
| 1 | **首页模板预览行为**：HomePage 当前通过 `dispatch({ type: 'SET_TEMPLATE' })` 直接修改 active 简历的模板用于预览。多简历后是否仍直接修改 active 简历？ | 是，保持现有行为。首页预览即为修改 active 简历模板，用户点"进入编辑器"后看到的就是预览效果 | 产品经理 |
| 2 | **复制简历的条目 ID**：复制时是否重新生成 education/experience 等条目的 ID？ | 是，重新生成所有条目 ID，避免潜在冲突 | 开发 |
| 3 | **删除后 activeId 选择策略**：删除当前 active 简历后，新 active 如何选择？ | 按 `updatedAt` 降序选择最近编辑的简历 | 产品经理 |
| 4 | **LocalStorage 容量阈值**：多少占比时告警？是否需要自动清理？ | 85% 时 Toast 告警，不自动清理（需用户手动删除旧简历） | 产品经理 |
| 5 | **`main.tsx` 缺失 `ToastProvider` import**：当前 `main.tsx` 使用了 `<ToastProvider>` 但未导入，这是既有 Bug | Phase 2B 顺带修复，补充 `import { ToastProvider } from './components/Toast'` | 开发 |
| 6 | **ResumePreview 模板分支缺失**：`switch` 语句缺少 `tech-blue` 和 `executive` 分支，这两个模板会 fallback 到 `classic` | 标记为技术债，**不在 Phase 2B 范围内修复**，需单独排期 | 产品经理 |
| 7 | **URL 中 resumeId 不存在时的处理**：用户手动输入不存在的 `/editor/invalid-id` | 重定向到 `/editor/:activeId`，Toast 提示"简历不存在" | 开发 |
| 8 | **v1 迁移后是否清除旧 key**：`resume-draft-v1` 迁移后是否删除？ | 不删除，保留作为回退保险。仅设置 `resume-migrated=true` 标记 | 开发 |

---

# Part B: 任务分解

## 6. 依赖包列表

**本阶段无需新增任何 npm 依赖包。**

所有功能均可通过现有技术栈实现：

| 功能需求 | 实现方式 | 是否需要新依赖 |
|----------|----------|---------------|
| 简历 ID 生成 | 现有 `newId()` 函数 | ❌ |
| 状态管理 | 现有 React Context + useReducer | ❌ |
| 路由 | 现有 react-router-dom 7 | ❌ |
| UI 组件 | 现有 Tailwind CSS + lucide-react 图标 | ❌ |
| 持久化 | 现有 LocalStorage | ❌ |
| 测试 | 现有 vitest | ❌ |

> **设计决策**：曾考虑引入 `nanoid` 替代 `newId()` 以获得更短的 ID，但现有 `newId()` 已包含时间戳+随机串，唯一性足够，且引入新依赖不符合最小变更原则。

---

## 7. 任务列表

### T01: 数据层基础 — 类型定义 + 存储层重构 + 数据迁移

| 属性 | 值 |
|------|-----|
| **对应 PRD** | 2B-1, 2B-2, 2B-3 |
| **优先级** | P0 |
| **依赖** | 无（所有后续任务的基础） |
| **实现顺序** | 第 1 位 |

**涉及文件**（5 个）：

| 文件 | 操作 | 改动要点 |
|------|------|----------|
| `types/resume.ts` | 修改 | `Resume` 接口新增 `id: string` 和 `createdAt: number` |
| `types/resumeStore.ts` | 新建 | `ResumeMeta`、`ResumeCollection`、`toMeta()` 函数 |
| `utils/defaultResume.ts` | 修改 | `defaultResume` 补充 `id`/`createdAt`；新增 `DEFAULT_RESUME_ID`、`defaultCollection`、`createBlankResume()`、`duplicateResume()` |
| `utils/storage.ts` | 修改 | 新增 `loadCollection()`/`saveCollection()`/`clearCollection()`/`checkStorageCapacity()`；保留 `loadResume()` 供迁移读取 v1；`STORAGE_KEY_V2 = 'resume-store-v2'` |
| `utils/migration.ts` | 新建 | `needsMigration()` 检测是否需要迁移；`migrateV1ToV2()` 执行 v1→v2 转换，保留旧 key |

**实现要点**：

1. **`Resume` 类型扩展**：仅新增 2 个字段，不修改任何现有字段，确保向后兼容
2. **`defaultResume`** 添加 `id: DEFAULT_RESUME_ID`（固定值 `'resume-default'`）和 `createdAt: Date.now()`
3. **`createBlankResume(template?, title?)`**：创建空白简历，所有内容字段为空字符串/空数组，但保留 `moduleOrder` 默认顺序
4. **`duplicateResume(source)`**：深拷贝 source，重新生成 `id`（`newId('resume')`），title 加 `" (副本)"` 后缀，**重新生成所有条目 ID**，重置 `createdAt`/`updatedAt`
5. **`loadCollection(fallback)`**：读取 `resume-store-v2`，不存在时调用迁移逻辑，都不存在返回 fallback
6. **`saveCollection(collection, debounceMs=500)`**：debounce 保存，保存前调用 `checkStorageCapacity()` 检测容量
7. **迁移逻辑**：读取 `resume-draft-v1` → 包装为 `{ version: 2, resumes: { [id]: {...oldResume, id, createdAt} }, activeId: id }` → 写入 v2 → 设置 `resume-migrated=true` → **不删除 v1 key**
8. **`checkStorageCapacity()`**：遍历 localStorage 计算已用空间，以 5MB 为阈值，85% 时返回 `{ ok: false }`

**验收标准**：
- `loadCollection()` 在无任何存储数据时返回 `defaultCollection`
- `loadCollection()` 在有 v1 数据时自动迁移并返回 v2 格式
- `saveCollection()` debounce 500ms 后写入 `resume-store-v2`
- `migrateV1ToV2()` 迁移后 v1 key 仍存在，`resume-migrated` 标记为 `true`
- `createBlankResume()` 返回的 Resume 所有内容字段为空
- `duplicateResume()` 返回的 Resume 有新 id，所有条目 id 已重新生成

---

### T02: 状态管理层重构 — Reducer + Context + Provider

| 属性 | 值 |
|------|-----|
| **对应 PRD** | 2B-4 |
| **优先级** | P0 |
| **依赖** | T01 |
| **实现顺序** | 第 2 位（T01 完成后立即开始） |

**涉及文件**（4 个）：

| 文件 | 操作 | 改动要点 |
|------|------|----------|
| `store/resumeReducer.ts` | 修改 | State 类型从 `Resume` 改为 `ResumeCollection`；24 种现有 Action 改为操作 `state.resumes[state.activeId]`；新增 5 种 Action |
| `store/ResumeContext.ts` | 修改 | `ResumeContextValue` 新增 `collection: ResumeCollection` 字段 |
| `store/ResumeProvider.tsx` | 修改 | 初始化改用 `loadCollection(defaultCollection)`；派生 `resume = collection.resumes[collection.activeId]`；保存改用 `saveCollection` |
| `store/useResume.ts` | 确认 | 无代码变更，但因 Context 类型变化需确认编译通过 |

**实现要点**：

1. **Reducer State 类型变更**：
   ```typescript
   // 变更前
   export function resumeReducer(state: Resume, action: ResumeAction): Resume
   // 变更后
   export function resumeReducer(state: ResumeCollection, action: ResumeAction): ResumeCollection
   ```

2. **24 种现有 Action 的适配模式**（以 `UPDATE_BASIC` 为例）：
   ```typescript
   case 'UPDATE_BASIC': {
     const active = state.resumes[state.activeId];
     const updated = { ...active, basic_info: { ...active.basic_info, [action.field]: action.value }, updatedAt: Date.now() };
     return { ...state, resumes: { ...state.resumes, [state.activeId]: updated } };
   }
   ```
   所有 24 种 Action 都遵循这个模式：取 active → 修改 → 写回 resumes 字典。

3. **5 种新增 Action**：
   - `CREATE_RESUME`：根据参数调用 `createBlankResume()` 或 `duplicateResume()`，加入 resumes，设为 activeId
   - `SWITCH_RESUME`：验证 id 存在，更新 activeId
   - `DELETE_RESUME`：从 resumes 删除；若删的是 activeId，按 updatedAt 降序选新 active；**至少保留 1 份**（Reducer 内不做守卫，由 UI 层守卫）
   - `DUPLICATE_RESUME`：调用 `duplicateResume()`，加入 resumes，设为 activeId
   - `RENAME_RESUME`：更新指定 resume 的 title 和 updatedAt

4. **Provider 派生 resume**：
   ```typescript
   const [collection, dispatch] = useReducer(resumeReducer, defaultCollection, (init) => loadCollection(init));
   const resume = collection.resumes[collection.activeId] ?? Object.values(collection.resumes)[0];
   useEffect(() => { saveCollection(collection); }, [collection]);
   ```

5. **边界处理**：activeId 对应的 resume 不存在时（理论上不应发生），fallback 到 resumes 中的第一份

**验收标准**：
- 现有 24 种 Action 在新 state 结构下行为完全一致（操作的是 active 简历）
- 5 种新 Action 正确执行创建/切换/删除/复制/重命名
- `DELETE_RESUME` 删除 active 简历时自动切换到其他简历
- Provider 正确派生 `resume`，现有 10 个无修改组件功能正常
- `collection` 变化时自动触发 `saveCollection`

---

### T03: 简历管理 UI 组件 — 列表 + 创建 + 切换 + 删除 + 复制 + 重命名

| 属性 | 值 |
|------|-----|
| **对应 PRD** | 2B-5, 2B-6, 2B-7, 2B-8, 2B-9, 2B-10 |
| **优先级** | P0 (2B-5~2B-8) / P1 (2B-9~2B-10) |
| **依赖** | T02 |
| **实现顺序** | 第 3 位（T02 完成后开始） |

**涉及文件**（4 个）：

| 文件 | 操作 | 改动要点 |
|------|------|----------|
| `components/ResumeListPanel.tsx` | 新建 | 简历列表抽屉组件；展示所有简历卡片（标题/模板/更新时间）；每张卡片支持切换/复制/重命名/删除操作 |
| `components/CreateResumeDialog.tsx` | 新建 | 创建简历对话框；三种模式：空白简历/从模板创建/复制现有简历；模板选择器复用 `TEMPLATE_OPTIONS` |
| `components/ResumeSwitcher.tsx` | 新建 | 编辑器顶部简历切换下拉；显示当前简历标题 + 下拉列表；选中后 dispatch `SWITCH_RESUME` + 导航 |
| `components/EditorToolbar.tsx` | 修改 | 在工具栏左侧（logo 和"编辑器"文字之间）嵌入 `ResumeSwitcher` |

**实现要点**：

1. **ResumeListPanel**（简历列表抽屉）：
   - 从 Context 获取 `collection`，遍历 `collection.resumes` 渲染卡片
   - 每张卡片显示：标题、模板名、`updatedAt` 相对时间（如"2分钟前"）
   - active 简历卡片高亮（蓝色边框 + "编辑中"标签）
   - 卡片操作按钮：切换（点击卡片）、复制（图标按钮）、重命名（图标按钮→内联编辑）、删除（图标按钮→二次确认）
   - 删除守卫：`Object.keys(collection.resumes).length <= 1` 时禁用删除，Toast 提示
   - 顶部"新建简历"按钮 → 打开 `CreateResumeDialog`
   - 可作为独立全屏抽屉或 HomePage 嵌入面板使用

2. **CreateResumeDialog**（创建对话框）：
   - 三个 Tab/选项：空白简历 / 从模板创建 / 复制现有
   - "空白简历"：直接创建，可输入标题
   - "从模板创建"：展示 5 个模板选择器（复用 HomePage 的 `TEMPLATE_OPTIONS`），选中后创建
   - "复制现有"：下拉选择已有简历，创建副本
   - 创建成功后 dispatch `CREATE_RESUME`，获取新 id，导航到 `/editor/:newId`

3. **ResumeSwitcher**（工具栏切换器）：
   - 从 Context 获取 `collection` 和 `dispatch`
   - 显示当前 active 简历的标题 + 下拉箭头图标
   - 点击展开下拉列表，列出所有简历（标题 + 更新时间）
   - 选中后：`dispatch({ type: 'SWITCH_RESUME', id })` + `navigate(/editor/${id})`
   - 底部"新建简历"链接 → 打开 `CreateResumeDialog`
   - 下拉使用 Tailwind 实现，不引入新 UI 库

4. **EditorToolbar 改动**：
   - 在 `<Link to="/">` logo 和 `<ChevronRight>` 之间插入 `<ResumeSwitcher />`
   - 替换原来静态的"编辑器"文字为动态的简历标题切换器

**验收标准**：
- ResumeListPanel 正确展示所有简历，active 简历高亮
- 创建空白/模板/复制三种模式均正常工作
- ResumeSwitcher 下拉切换后 URL 和内容同步更新
- 删除最后一份简历时被阻止并提示
- 重命名后列表和切换器同步更新标题
- 复制后新简历出现在列表中并自动切换

---

### T04: 路由 + 页面集成 + 技术债修复

| 属性 | 值 |
|------|-----|
| **对应 PRD** | 2B-11 + 技术债（HomePage 文案修复 + main.tsx import 修复） |
| **优先级** | P0 |
| **依赖** | T02, T03 |
| **实现顺序** | 第 4 位（T03 完成后开始） |

**涉及文件**（3 个）：

| 文件 | 操作 | 改动要点 |
|------|------|----------|
| `App.tsx` | 修改 | 新增 `/editor/:resumeId` 动态路由；`/editor` 重定向到 `/editor/:activeId` |
| `pages/EditorPage.tsx` | 修改 | `useParams` 读取 resumeId；mount/URL 变化时 dispatch `SWITCH_RESUME`；处理无效 resumeId |
| `pages/HomePage.tsx` | 修改 | 新增"我的简历"列表入口卡片（嵌入 ResumeListPanel 或链接）；修复"3套模板"→"5套模板" |

**附带修复**（技术债）：

| 文件 | 操作 | 改动要点 |
|------|------|----------|
| `src/main.tsx` | 修改 | 补充缺失的 `import { ToastProvider } from './components/Toast'` |

**实现要点**：

1. **App.tsx 路由变更**：
   ```tsx
   <Routes>
     <Route path="/" element={<HomePage />} />
     <Route path="/editor" element={<EditorRedirect />} />
     <Route path="/editor/:resumeId" element={<EditorPage />} />
     <Route path="*" element={<EditorRedirect />} />
   </Routes>
   ```
   - `EditorRedirect`：从 Context 读取 `collection.activeId`，`<Navigate to={`/editor/${activeId}`} replace />`

2. **EditorPage URL 参数处理**：
   ```tsx
   const { resumeId } = useParams<{ resumeId: string }>();
   const { collection, dispatch } = useResume();
   
   useEffect(() => {
     if (resumeId && resumeId !== collection.activeId) {
       if (collection.resumes[resumeId]) {
         dispatch({ type: 'SWITCH_RESUME', id: resumeId });
       } else {
         // 无效 ID，重定向到 active 简历
         navigate(`/editor/${collection.activeId}`, { replace: true });
         showToast('简历不存在，已切换到默认简历', 'info');
       }
     }
   }, [resumeId]);
   ```

3. **HomePage 改动**：
   - 在 Hero 区域和 Features 之间（或 Features 之后）新增"我的简历"区块
   - 如果 `Object.keys(collection.resumes).length > 0`，展示简历列表入口（简略卡片 + "管理全部"链接）
   - 每张卡片点击跳转 `/editor/:resumeId`
   - "新建简历"按钮打开 `CreateResumeDialog`
   - **文案修复**：第 94 行 `"3 套模板 + 主题色"` → `"5 套模板 + 主题色"`；第 96 行描述同步更新

4. **main.tsx 修复**：
   ```tsx
   import { ToastProvider } from './components/Toast';  // 新增
   ```

**验收标准**：
- `/editor` 自动重定向到 `/editor/:activeId`
- `/editor/:resumeId` 正确加载指定简历
- 无效 resumeId 重定向到 active 简历并提示
- URL 变化时简历内容同步切换
- HomePage 展示已有简历列表入口
- HomePage 文案显示"5套模板"
- `main.tsx` 编译无 `ToastProvider` 未定义错误

---

### T05: 测试 — 迁移测试 + 存储测试 + 回归验证

| 属性 | 值 |
|------|-----|
| **对应 PRD** | 2B-12, 2B-13 |
| **优先级** | P0 |
| **依赖** | T01, T02, T03, T04 |
| **实现顺序** | 第 5 位（全部功能完成后） |

**涉及文件**（3 个）：

| 文件 | 操作 | 改动要点 |
|------|------|----------|
| `utils/migration.test.ts` | 新建 | 测试 `needsMigration()`、`migrateV1ToV2()`；覆盖：v1 存在→迁移、v1 不存在→null、已迁移→不重复迁移、迁移后 v1 key 保留 |
| `utils/storage.v2.test.ts` | 新建 | 测试 `loadCollection()`、`saveCollection()`、`clearCollection()`、`checkStorageCapacity()`；覆盖：空存储→fallback、正常读写、debounce、容量检测 |
| `utils/storage.test.ts` | 修改 | 适配 v2 结构；保留 v1 函数（`loadResume`/`saveResume`/`clearResume`）的测试，确保迁移读取 v1 的逻辑不被破坏 |

**实现要点**：

1. **migration.test.ts 测试用例**：
   - v1 存在且未迁移 → `needsMigration()` 返回 `true`
   - v1 存在且已迁移（`resume-migrated=true`）→ `needsMigration()` 返回 `false`
   - v1 不存在 → `needsMigration()` 返回 `false`
   - `migrateV1ToV2()` 返回正确的 `ResumeCollection` 结构（version=2, resumes 有 1 份, activeId 匹配）
   - 迁移后 resume 包含 `id` 和 `createdAt`
   - 迁移后 v1 key 仍存在于 localStorage

2. **storage.v2.test.ts 测试用例**：
   - `loadCollection(defaultCollection)` 无存储时返回 fallback
   - `loadCollection` 有 v2 数据时返回解析后的 collection
   - `loadCollection` 合并 fallback 字段（确保新增字段有默认值）
   - `saveCollection` debounce 后写入 `resume-store-v2`
   - `saveCollection` 多次调用只保存最后一次（debounce）
   - `clearCollection` 清除 `resume-store-v2`
   - `checkStorageCapacity` 返回正确格式

3. **storage.test.ts 适配**：
   - 保留现有 `loadResume`/`saveResume`/`clearResume` 测试用例（v1 函数仍被迁移逻辑使用）
   - 确保测试中的 mock localStorage 行为与 v2 函数兼容
   - 如 v1 函数签名未变，现有测试无需修改

4. **回归验证清单（2B-13）**：
   - [ ] 现有 48 个测试全部通过
   - [ ] 基本信息编辑（姓名/邮箱/电话等）正常保存
   - [ ] 教育/工作/项目/技能 CRUD 正常
   - [ ] 模板切换正常（5 套模板）
   - [ ] 主题色/字体/头像设置正常
   - [ ] 自动排版（4 档）正常
   - [ ] 手动排版正常
   - [ ] 模块拖拽排序正常
   - [ ] 导入简历（替换/合并）正常
   - [ ] 导出 PDF 正常
   - [ ] 打印功能正常
   - [ ] 新手引导正常
   - [ ] 移动端 Tab 切换正常
   - [ ] 缩放控制正常
   - [ ] **新增**：多简历创建/切换/删除/复制/重命名正常
   - [ ] **新增**：数据迁移后旧简历内容完整
   - [ ] **新增**：刷新页面后多简历数据不丢失

**验收标准**：
- 所有 migration 测试通过
- 所有 storage v2 测试通过
- 现有 storage v1 测试不受影响
- 现有 48 个测试全部通过（可能需要适配测试中的 state 初始化方式）
- 回归验证清单全部通过

---

## 8. 共享知识（跨文件约定）

### 8.1 LocalStorage Key 命名规范

| Key | 用途 | 生命周期 | 操作方 |
|-----|------|----------|--------|
| `resume-store-v2` | 多简历集合（主存储） | Phase 2B 起，长期 | `saveCollection` / `loadCollection` |
| `resume-draft-v1` | 旧版单简历（迁移源 + 回退备份） | Phase 2B 迁移后保留不删 | `loadResume`（迁移读取）/ `migrateV1ToV2` |
| `resume-migrated` | 迁移标记，值为 `'true'` | 迁移后永久 | `migrateV1ToV2` 写入 / `needsMigration` 读取 |
| `onboarding-done` | 新手引导完成标记 | 已有，不变 | EditorPage |

**命名约定**：
- 简历相关：`resume-*`
- 版本后缀：`-v{n}`（如 `resume-store-v2`）
- 标记类：`resume-{action}-done` 或 `resume-{state}`

### 8.2 Resume ID 生成规则

```typescript
// 简历 ID
newId('resume')  →  'resume-1751234567890-a3b7k'
// 格式：{prefix}-{timestamp}-{random5}

// 条目 ID（各模块独立前缀）
newId('edu')  →  'edu-1751234567890-b2c8m'
newId('exp')  →  'exp-1751234567890-d4e9p'
newId('prj')  →  'prj-1751234567890-f5g0q'
newId('sk')   →  'sk-1751234567890-h6i1r'
```

- 默认简历使用固定 ID `resume-default`（`DEFAULT_RESUME_ID` 常量）
- 用户新建的简历使用 `newId('resume')` 生成动态 ID
- 复制简历时，resume ID 和所有条目 ID 均重新生成

### 8.3 Reducer State 结构变化说明

```typescript
// ===== 变更前 =====
// state 类型：Resume（单个简历）
// state 直接就是 Resume 对象
function resumeReducer(state: Resume, action: ResumeAction): Resume

// ===== 变更后 =====
// state 类型：ResumeCollection（简历集合）
// state 包含 resumes 字典 + activeId
function resumeReducer(state: ResumeCollection, action: ResumeAction): ResumeCollection

// 现有 24 种 Action 的适配模式：
// 1. 取出 active 简历：const active = state.resumes[state.activeId]
// 2. 对 active 执行原有逻辑（不变）
// 3. 写回：{ ...state, resumes: { ...state.resumes, [state.activeId]: updatedActive } }
```

**重要**：Reducer 内部不处理"至少保留 1 份简历"的守卫逻辑——这是 UI 层（ResumeListPanel）的职责。Reducer 只负责纯数据操作。

### 8.4 Context Value 接口变化说明

```typescript
// ===== 变更前 =====
interface ResumeContextValue {
  resume: Resume;
  dispatch: React.Dispatch<ResumeAction>;
}
// useResume() → { resume, dispatch }

// ===== 变更后 =====
interface ResumeContextValue {
  resume: Resume;                    // 派生属性：collection.resumes[collection.activeId]
  collection: ResumeCollection;      // 新增：完整集合
  dispatch: React.Dispatch<ResumeAction>;
}
// useResume() → { resume, collection, dispatch }
```

**对所有使用 `useResume()` 的组件的影响**：

| 使用模式 | 影响 | 行动 |
|----------|------|------|
| `const { resume, dispatch } = useResume()` | **无影响** — `resume` 仍是 active 简历，`dispatch` 仍支持 24 种现有 Action | 无需修改 |
| `const { resume } = useResume()` | **无影响** — `resume` 仍是 active 简历 | 无需修改 |
| `const { dispatch } = useResume()` | **无影响** — `dispatch` 接口不变 | 无需修改 |
| 需要访问简历列表的组件 | **新增** — 使用 `const { collection } = useResume()` | 新组件使用此模式 |

### 8.5 路由约定

| 路由 | 组件 | 行为 |
|------|------|------|
| `/` | HomePage | 首页 + "我的简历"列表入口 |
| `/editor` | EditorRedirect | 重定向到 `/editor/:activeId` |
| `/editor/:resumeId` | EditorPage | 加载指定简历（dispatch SWITCH_RESUME） |
| `*` | EditorRedirect | 兜底重定向到 active 简历编辑器 |

### 8.6 文件依赖关系速查

```
types/resume.ts ← (被所有文件引用)
types/resumeStore.ts ← (被 storage/reducer/provider/components 引用)
     ↑
utils/defaultResume.ts (引用 types/resume + types/resumeStore)
     ↑
utils/storage.ts (引用 types/resumeStore + defaultResume)
utils/migration.ts (引用 types/resumeStore + defaultResume + storage)
     ↑
store/resumeReducer.ts (引用 types/resume + types/resumeStore + defaultResume)
     ↑
store/ResumeContext.ts (引用 types/resume + types/resumeStore + resumeReducer)
     ↑
store/ResumeProvider.tsx (引用 storage + defaultResume + resumeReducer + ResumeContext)
     ↑
所有组件和页面 (通过 useResume 消费 Context)
```

---

## 9. 任务依赖图

```mermaid
graph TD
    T01[T01: 数据层基础<br/>类型 + 存储 + 迁移<br/>2B-1,2B-2,2B-3]
    T02[T02: 状态管理层重构<br/>Reducer + Context + Provider<br/>2B-4]
    T03[T03: 简历管理 UI 组件<br/>列表+创建+切换+删除+复制+重命名<br/>2B-5~2B-10]
    T04[T04: 路由+页面集成+技术债<br/>动态路由+HomePage+main.tsx<br/>2B-11+技术债]
    T05[T05: 测试<br/>迁移测试+存储测试+回归<br/>2B-12,2B-13]

    T01 --> T02
    T02 --> T03
    T02 --> T04
    T03 --> T04
    T01 --> T05
    T02 --> T05
    T03 --> T05
    T04 --> T05

    style T01 fill:#dbeafe,stroke:#3b82f6,stroke-width:2px
    style T02 fill:#dbeafe,stroke:#3b82f6,stroke-width:2px
    style T03 fill:#dbeafe,stroke:#3b82f6,stroke-width:2px
    style T04 fill:#dbeafe,stroke:#3b82f6,stroke-width:2px
    style T05 fill:#fef3c7,stroke:#f59e0b,stroke-width:2px
```

**依赖说明**：

| 任务 | 前置依赖 | 说明 |
|------|----------|------|
| T01 | 无 | 基础数据层，所有任务的地基 |
| T02 | T01 | Reducer 需要新类型定义和工厂函数 |
| T03 | T02 | UI 组件需要新的 Context 接口（collection + dispatch） |
| T04 | T02, T03 | 路由需要 Provider 就绪；页面需要 UI 组件就绪 |
| T05 | T01~T04 | 测试需要全部功能实现完成 |

**并行可能性**：
- T03 和 T04 可以在 T02 完成后**部分并行**：T04 的路由改动不依赖 T03 的 UI 组件，但 HomePage 的"我的简历"入口需要 T03 的 ResumeListPanel
- 建议执行顺序：T01 → T02 → T03 → T04 → T05（严格串行，降低集成风险）

---

## 附录：Reducer Action 完整清单（29 种）

### 现有 24 种 Action（操作 active 简历，签名不变）

| # | Action Type | 说明 | 变更 |
|---|-------------|------|------|
| 1 | `UPDATE_BASIC` | 更新基本信息字段 | 内部改为操作 active 简历 |
| 2 | `ADD_EDUCATION` | 新增教育经历 | 同上 |
| 3 | `UPDATE_EDUCATION` | 更新教育经历 | 同上 |
| 4 | `REMOVE_EDUCATION` | 删除教育经历 | 同上 |
| 5 | `ADD_EXPERIENCE` | 新增工作经历 | 同上 |
| 6 | `UPDATE_EXPERIENCE` | 更新工作经历 | 同上 |
| 7 | `REMOVE_EXPERIENCE` | 删除工作经历 | 同上 |
| 8 | `ADD_PROJECT` | 新增项目经历 | 同上 |
| 9 | `UPDATE_PROJECT` | 更新项目经历 | 同上 |
| 10 | `REMOVE_PROJECT` | 删除项目经历 | 同上 |
| 11 | `ADD_SKILL` | 新增技能 | 同上 |
| 12 | `UPDATE_SKILL` | 更新技能 | 同上 |
| 13 | `REMOVE_SKILL` | 删除技能 | 同上 |
| 14 | `SET_TEMPLATE` | 设置模板 | 同上 |
| 15 | `SET_THEME_COLOR` | 设置主题色 | 同上 |
| 16 | `SET_FONT_STYLE` | 设置字体 | 同上 |
| 17 | `TOGGLE_AVATAR` | 切换头像显示 | 同上 |
| 18 | `SET_AVATAR_SHAPE` | 设置头像形状 | 同上 |
| 19 | `SET_LAYOUT_MODE` | 设置排版模式 | 同上 |
| 20 | `SET_LAYOUT_LEVEL` | 设置排版档位 | 同上 |
| 21 | `SET_LAYOUT_MANUAL` | 设置手动排版参数 | 同上 |
| 22 | `REORDER_MODULES` | 重排模块顺序 | 同上 |
| 23 | `IMPORT_RESUME` | 导入简历（替换/合并） | 同上 |
| 24 | `RESET` | 重置当前简历内容 | 同上 |

### 新增 5 种 Action（集合管理）

| # | Action Type | Payload | 说明 |
|---|-------------|---------|------|
| 25 | `CREATE_RESUME` | `{ title?, template?, fromResumeId? }` | 创建新简历（空白/模板/复制），自动设为 active |
| 26 | `SWITCH_RESUME` | `{ id: string }` | 切换 active 简历 |
| 27 | `DELETE_RESUME` | `{ id: string }` | 删除指定简历；若删的是 active，自动切换 |
| 28 | `DUPLICATE_RESUME` | `{ id: string }` | 复制指定简历，副本自动设为 active |
| 29 | `RENAME_RESUME` | `{ id: string, title: string }` | 重命名指定简历 |

---

*文档结束*
