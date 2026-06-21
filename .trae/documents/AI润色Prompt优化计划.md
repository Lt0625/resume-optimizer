# AI润色Prompt优化计划

## Summary
当前AI润色Prompt过于通用，缺乏行业针对性、内容结构化和关键词强化能力，导致不同行业/职位的简历润色效果同质化。需要重构Prompt系统，引入行业感知、职位感知和结构化输出，提升润色精准度。

## Current State Analysis

### 当前Prompt（aiService.ts 第115-134行）
```
请优化以下{类型}，要求：
1. 使用强动词开头
2. 加入量化数据
3. 采用 STAR 法则
4. 适当扩展内容
5. 保持原意不变
```

### 局限性分析

| 问题 | 具体表现 | 影响 |
|------|---------|------|
| **无行业感知** | 前端开发和财务审计用同一套prompt，产出的动词和关键词无差异 | 润色结果缺乏行业专业性 |
| **无职位层级区分** | 应届生和总监用同一标准，无法体现管理层级差异 | 高级职位润色效果不足 |
| **动词库单一** | 只举例了"主导、负责、设计、实现"4个动词 | 不同行业需要不同的强动词 |
| **无关键词强化** | 不识别行业关键词（如React、K8s、ROI等） | 无法通过ATS系统筛选 |
| **输出格式单一** | 只返回一段文本+3条建议 | 无法提供多个版本供选择 |
| **System Prompt过简** | 只有一句话描述角色 | 缺乏详细的润色策略指导 |

## Proposed Changes

### Change 1: 重构 aiService.ts - 引入行业感知Prompt系统

**文件**: `resume-app/src/services/aiService.ts`

#### 1.1 扩展 AIEnhanceRequest 接口
```typescript
export interface AIEnhanceRequest {
  text: string;
  type: 'experience' | 'project' | 'summary' | 'education';
  industry?: string;      // 新增：行业（如"互联网"、"金融"、"制造"）
  position?: string;      // 新增：职位（如"前端工程师"、"产品经理"）
  level?: 'junior' | 'mid' | 'senior' | 'lead';  // 新增：职级
}
```

#### 1.2 新增行业动词库和关键词库
```typescript
const INDUSTRY_VERBS: Record<string, string[]> = {
  '互联网': ['主导', '架构', '重构', '优化', '落地', '迭代', '赋能', '驱动'],
  '金融': ['统筹', '风控', '合规', '审计', '建模', '对冲', '配置'],
  '制造': ['精益', '降本', '提效', '工艺', '品控', '良率'],
  '医疗': ['临床', '合规', '循证', '诊疗', '随访'],
  '教育': ['教研', '课程', '评估', '辅导', '培养'],
  '通用': ['主导', '负责', '设计', '实现', '推动', '建立', '优化', '提升'],
};

const LEVEL_WEIGHT: Record<string, string> = {
  junior: '侧重执行力和学习能力，突出具体技术细节和成长',
  mid: '侧重独立负责和协作能力，突出项目成果和技术深度',
  senior: '侧重架构设计和团队影响力，突出业务价值和技术决策',
  lead: '侧重战略规划和组织管理，突出团队规模、业务指标和跨部门协作',
};
```

#### 1.3 重构 buildPrompt 函数
- 根据 industry 选择对应动词库
- 根据 level 调整润色侧重点
- System Prompt 扩展为更详细的角色描述
- 新增"行业关键词强化"要求
- 输出格式增加"备选方案"

#### 1.4 扩展 System Prompt
```
你是一位资深简历优化顾问，拥有10年HR和猎头经验。你的专长包括：
- STAR法则（情境-任务-行动-结果）结构化表达
- 量化数据提取和呈现
- 行业关键词优化（ATS系统友好）
- 不同职级的语言风格适配

润色原则：
1. 保持原文核心信息不变
2. 使用行业相关的强动词开头
3. 挖掘并补充合理的量化数据
4. 强化行业关键词，提升ATS通过率
5. 根据职级调整语言风格（执行层→管理层）
6. 语言简洁有力，避免空泛描述
```

### Change 2: 修改 AIEnhanceModal.tsx - 添加行业和职位选择

**文件**: `resume-app/src/components/AIEnhanceModal.tsx`

#### 2.1 扩展接口
```typescript
interface AIEnhanceModalProps {
  text: string;
  type: 'experience' | 'project' | 'summary' | 'education';
  onApply: (enhancedText: string) => void;
  onClose: () => void;
  industry?: string;       // 新增
  position?: string;       // 新增
  level?: string;          // 新增
}
```

#### 2.2 在idle状态下添加可选的行业/职位/职级选择器
- 使用下拉选择框，默认可折叠
- 用户可选择行业、职位、职级（均为可选）
- 选择后传递给 enhanceResumeContent

### Change 3: 从 ResumeContext 传递职位信息

**文件**: `resume-app/src/components/ExperienceForm.tsx`, `ProjectsForm.tsx`, `BasicInfoForm.tsx`

- `BasicInfo` 已有 `title` 字段（如"高级前端工程师"），可直接作为 position 传递
- 通过 `useResume()` 获取 `resume.basic_info.title`
- 将 position 传递给 AIEnhanceButton → AIEnhanceModal → enhanceResumeContent
- industry 和 level 暂不自动推断，仅作为 AIEnhanceModal 中的可选选择器

### Change 4: 优化 JSON 输出格式

新的返回格式：
```json
{
  "enhanced": "主要优化版本",
  "alternative": "备选版本（不同风格）",
  "suggestions": ["改进点1", "改进点2", "改进点3"],
  "keywords": ["关键词1", "关键词2"]
}
```

## Assumptions & Decisions
- 行业和职位选择为可选，不填则使用通用Prompt
- 不引入外部行业数据库，使用内置动词库和关键词规则
- max_tokens 从500提升到800，以容纳更丰富的输出
- 备选方案为可选展示，不强制显示

## Verification
1. TypeScript编译通过
2. 不选择行业/职位时，使用通用Prompt（向后兼容）
3. 选择行业后，润色结果使用对应行业的动词
4. 选择不同职级后，润色风格有明显差异
5. JSON解析正常，降级方案正常工作
