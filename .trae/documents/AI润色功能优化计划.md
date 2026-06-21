# AI润色功能优化计划

## Summary
当前AI润色功能存在三个问题：1) Prompt限制字数导致内容无法扩展；2) 改进建议混入润色结果文本中；3) 改进建议解析不准确。需要优化Prompt、解析逻辑和UI展示。

## Current State Analysis

### 问题1：Prompt限制字数
[aiService.ts](file:///c:/Users/lt/Desktop/规划简历优化网页开发/resume-app/src/services/aiService.ts) 第106行 `控制在 50-80 字以内` 导致AI无法扩展内容。

### 问题2：改进建议混入润色结果
第76行 `enhancedText.replace(/\*\*优化后[：:]\s*/i, '').trim()` 只去掉了"优化后："前缀，但**改进点**部分仍留在文本中。

### 问题3：改进建议解析不准确
[aiService.ts](file:///c:/Users/lt/Desktop/规划简历优化网页开发/resume-app/src/services/aiService.ts) 第120-128行 `extractSuggestions` 用正则分割，但AI返回的markdown格式（`**改进点：** 1. xxx; 2. xxx`）导致解析出空字符串或带`**`的脏数据。

### 问题4：UI显示原始markdown
[AIEnhanceModal.tsx](file:///c:/Users/lt/Desktop/规划简历优化网页开发/resume-app/src/components/AIEnhanceModal.tsx) 第109行直接渲染 `enhancedText`，包含未解析的 `**` markdown标记。

## Proposed Changes

### Change 1: 优化 Prompt（aiService.ts）
**文件**: `resume-app/src/services/aiService.ts`

**修改 buildPrompt 函数**：
- 移除"控制在 50-80 字以内"限制
- 添加"适当扩展内容，增强可读性和信息量"
- 要求AI返回JSON格式（而非markdown），确保润色文本和建议完全分离

新Prompt：
```
请优化以下{类型}，要求：
1. 使用强动词开头（如"主导"、"负责"、"设计"、"实现"等）
2. 加入量化数据（如百分比、数量、时间等）
3. 采用 STAR 法则（情境-任务-行动-结果）
4. 适当扩展内容，增强可读性和信息量
5. 保持原意不变，语言流畅专业

原文：
{text}

请严格按以下JSON格式返回（不要返回其他内容）：
{{"enhanced": "优化后的文本", "suggestions": ["改进点1", "改进点2", "改进点3"]}}
```

### Change 2: 修改响应解析逻辑（aiService.ts）
**文件**: `resume-app/src/services/aiService.ts`

**修改 enhanceResumeContent 函数**：
- 移除 `extractSuggestions` 函数（不再需要）
- 改为解析JSON响应
- 添加JSON解析失败的降级处理（回退到正则提取）

新逻辑：
```typescript
const data = await response.json();
const rawContent = data.choices?.[0]?.message?.content || '';

try {
  // 尝试解析JSON
  const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    const parsed = JSON.parse(jsonMatch[0]);
    return {
      success: true,
      enhancedText: parsed.enhanced || rawContent,
      suggestions: parsed.suggestions || [],
    };
  }
} catch {
  // JSON解析失败，回退到正则提取
}
// 回退逻辑...
```

### Change 3: 清理UI中的markdown标记（AIEnhanceModal.tsx）
**文件**: `resume-app/src/components/AIEnhanceModal.tsx`

**修改润色结果显示区域**（第109行）：
- 添加一个 `cleanMarkdown` 辅助函数，去除 `**` 标记
- 确保即使API返回含markdown的文本，UI也能干净显示

```typescript
const cleanMarkdown = (text: string) => text.replace(/\*\*/g, '').trim();
```

### Change 4: 改进建议UI优化（AIEnhanceModal.tsx）
**文件**: `resume-app/src/components/AIEnhanceModal.tsx`

**修改改进建议显示区域**（第114-127行）：
- 每条建议前添加序号
- 确保建议文本干净（无markdown标记）

## Assumptions & Decisions
- DeepSeek API 返回的文本可能包含JSON也可能包含markdown，需要两种解析策略
- JSON格式是首选，markdown正则提取作为降级方案
- 不改变AIEnhanceButton和自动润色逻辑，只优化Prompt和解析

## Verification
1. 调用AI润色，验证润色结果不含 `**` markdown标记
2. 验证改进建议与润色结果完全分离
3. 验证润色结果内容比原文更丰富（有扩展）
4. 验证JSON解析失败时降级方案正常工作
5. TypeScript编译通过
