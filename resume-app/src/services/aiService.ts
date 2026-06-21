/**
 * AI 润色服务 - 调用 DeepSeek API
 * 提供简历描述的智能优化建议
 * 支持行业感知、职位层级适配和关键词强化
 */

const DEEPSEEK_API_KEY = import.meta.env.VITE_DEEPSEEK_API_KEY || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

export interface AIEnhanceRequest {
  text: string;
  type: 'experience' | 'project' | 'summary' | 'education';
  industry?: string;
  position?: string;
  level?: 'junior' | 'mid' | 'senior' | 'lead';
}

export interface AIEnhanceResponse {
  success: boolean;
  enhancedText: string;
  alternativeText?: string;
  suggestions: string[];
  keywords?: string[];
  error?: string;
}

/**
 * 行业强动词库
 */
const INDUSTRY_VERBS: Record<string, string[]> = {
  '互联网': ['主导', '架构', '重构', '优化', '落地', '迭代', '赋能', '驱动', '搭建', '推进'],
  '金融': ['统筹', '管控', '建模', '对冲', '配置', '审计', '合规', '风控', '测算'],
  '制造': ['精益', '降本', '提效', '优化工艺', '品控', '提升良率', '标准化', '自动化'],
  '医疗': ['临床', '循证', '诊疗', '随访', '合规', '质控', '标准化'],
  '教育': ['教研', '课程设计', '评估', '辅导', '培养', '体系搭建'],
  '营销': ['策划', '投放', '转化', '获客', '增长', '品牌', '运营'],
  '通用': ['主导', '负责', '设计', '实现', '推动', '建立', '优化', '提升'],
};

/**
 * 职级润色侧重点
 */
const LEVEL_FOCUS: Record<string, string> = {
  junior: '侧重执行力和学习能力，突出具体技术细节、工具使用和快速成长，语言务实',
  mid: '侧重独立负责和协作能力，突出项目成果、技术深度和跨团队协作',
  senior: '侧重架构设计和技术决策，突出业务价值、技术影响力和 mentoring',
  lead: '侧重战略规划和组织管理，突出团队规模、业务指标、跨部门协作和技术愿景',
};

/**
 * System Prompt
 */
const SYSTEM_PROMPT = `你是一位资深简历优化顾问，拥有10年HR和猎头经验。你的专长包括：
- STAR法则（情境-任务-行动-结果）结构化表达
- 量化数据提取和呈现
- 行业关键词优化（ATS系统友好）
- 不同职级的语言风格适配

润色原则：
1. 保持原文核心信息不变，不编造虚假经历
2. 使用行业相关的强动词开头
3. 挖掘并补充合理的量化数据（如原文已有数据则保留并强化）
4. 强化行业关键词，提升ATS通过率
5. 根据职级调整语言风格
6. 语言简洁有力，避免空泛描述和套话
7. 适当扩展内容，增强可读性和信息量`;

/**
 * 调用 DeepSeek API 润色简历内容
 */
export async function enhanceResumeContent(request: AIEnhanceRequest): Promise<AIEnhanceResponse> {
  const { text, type, industry, position, level } = request;

  if (!text.trim()) {
    return {
      success: false,
      enhancedText: '',
      suggestions: [],
      error: '请输入需要润色的内容',
    };
  }

  const prompt = buildPrompt(text, type, industry, position, level);

  try {
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-v4-flash',
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 800,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API 请求失败 (${response.status})`);
    }

    const data = await response.json();
    const rawContent = data.choices?.[0]?.message?.content || '';

    // 优先尝试解析JSON格式
    try {
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          success: true,
          enhancedText: parsed.enhanced || rawContent,
          alternativeText: parsed.alternative || undefined,
          suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
          keywords: Array.isArray(parsed.keywords) ? parsed.keywords : undefined,
        };
      }
    } catch {
      // JSON解析失败，回退到正则提取
    }

    // 降级：从markdown格式中提取
    const enhancedText = rawContent
      .replace(/\*\*优化后[：:]\s*/i, '')
      .replace(/\*\*改进点[：:][\s\S]*/i, '')
      .replace(/\*\*/g, '')
      .trim();

    const suggestions = extractSuggestions(rawContent);

    return {
      success: true,
      enhancedText,
      suggestions,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : '未知错误';
    console.error('[AI Enhance] 润色失败:', errorMsg);
    return {
      success: false,
      enhancedText: '',
      suggestions: [],
      error: `润色失败：${errorMsg}`,
    };
  }
}

/**
 * 构建 Prompt
 */
function buildPrompt(
  text: string,
  type: 'experience' | 'project' | 'summary' | 'education',
  industry?: string,
  position?: string,
  level?: 'junior' | 'mid' | 'senior' | 'lead'
): string {
  const typeLabels = {
    experience: '工作经历描述',
    project: '项目经历描述',
    summary: '个人简介',
    education: '教育经历描述',
  };

  // 获取行业动词
  const verbs = industry && INDUSTRY_VERBS[industry]
    ? INDUSTRY_VERBS[industry]
    : INDUSTRY_VERBS['通用'];

  // 构建上下文信息
  const contextParts: string[] = [];
  if (industry) contextParts.push(`行业：${industry}`);
  if (position) contextParts.push(`职位：${position}`);
  if (level) contextParts.push(`职级：${level === 'junior' ? '初级' : level === 'mid' ? '中级' : level === 'senior' ? '高级' : '管理/领导'}`);

  const contextStr = contextParts.length > 0 ? `\n背景信息：${contextParts.join('、')}` : '';

  // 职级侧重点
  const levelStr = level && LEVEL_FOCUS[level] ? `\n6. 职级适配：${LEVEL_FOCUS[level]}` : '';

  return `请优化以下${typeLabels[type]}，要求：
1. 使用强动词开头（优先使用：${verbs.join('、')}）
2. 加入量化数据（如百分比、数量、时间、规模等）
3. 采用 STAR 法则（情境-任务-行动-结果）
4. 适当扩展内容，增强可读性和信息量
5. 保持原意不变，语言流畅专业${levelStr}
6. 强化行业关键词，提升ATS系统通过率
${contextStr}

原文：
${text}

请严格按以下JSON格式返回（不要返回其他内容）：
{"enhanced": "优化后的文本（主要版本）", "alternative": "备选版本（不同风格或角度）", "suggestions": ["改进点1", "改进点2", "改进点3"], "keywords": ["关键词1", "关键词2"]}`;
}

/**
 * 从markdown格式的响应中提取建议（降级方案）
 */
function extractSuggestions(text: string): string[] {
  const match = text.match(/\*\*改进点[：:]\s*([\s\S]+)/i);
  if (!match) return [];

  return match[1]
    .split(/\n|•|;/)
    .map((s) => s.replace(/^\d+[.、]\s*/, '').replace(/\*\*/g, '').trim())
    .filter((s) => s.length > 0 && s.length < 100)
    .slice(0, 3);
}

/**
 * 批量润色（用于工作经历的 bullet 列表）
 */
export async function enhanceBulletPoints(
  bullets: string[],
  options?: { industry?: string; position?: string; level?: 'junior' | 'mid' | 'senior' | 'lead' }
): Promise<{ text: string; suggestions: string[] }[]> {
  const results: { text: string; suggestions: string[] }[] = [];

  for (const bullet of bullets) {
    if (!bullet.trim()) {
      results.push({ text: bullet, suggestions: [] });
      continue;
    }

    const response = await enhanceResumeContent({
      text: bullet,
      type: 'experience',
      ...options,
    });

    results.push({
      text: response.success ? response.enhancedText : bullet,
      suggestions: response.suggestions,
    });

    // 避免请求过快，添加小延迟
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  return results;
}
