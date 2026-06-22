import type { Resume } from '../types/resume';
import { scoreContent as scoreBullet } from './contentScore';

interface HealthScore {
  total: number;
  completeness: number;
  contentQuality: number;
  layout: number;
  keywords: number;
  suggestions: string[];
}

/**
 * 计算简历健康度评分
 */
export function calculateHealthScore(resume: Resume): HealthScore {
  // 1. 完整度评分（30%）
  const completeness = calculateCompleteness(resume);
  
  // 2. 内容质量评分（40%）
  const contentQuality = calculateContentQuality(resume);
  
  // 3. 排版规范评分（20%）
  const layout = calculateLayoutScore(resume);
  
  // 4. 关键词覆盖评分（10%）
  const keywords = calculateKeywordsScore(resume);
  
  // 总分
  const total = Math.round(completeness * 0.3 + contentQuality * 0.4 + layout * 0.2 + keywords * 0.1);
  
  // 改进建议
  const suggestions = generateSuggestions(resume, completeness, contentQuality, layout, keywords);
  
  return {
    total,
    completeness,
    contentQuality,
    layout,
    keywords,
    suggestions,
  };
}

/**
 * 计算完整度评分
 */
function calculateCompleteness(resume: Resume): number {
  const fields = [
    { key: 'name', value: resume.basic_info.name, weight: 15 },
    { key: 'title', value: resume.basic_info.title, weight: 15 },
    { key: 'email', value: resume.basic_info.email, weight: 10 },
    { key: 'phone', value: resume.basic_info.phone, weight: 10 },
    { key: 'location', value: resume.basic_info.location, weight: 5 },
    { key: 'summary', value: resume.basic_info.summary, weight: 10 },
    { key: 'education', value: resume.education.length > 0, weight: 15 },
    { key: 'experience', value: resume.experience.length > 0, weight: 15 },
    { key: 'skills', value: resume.skills.length > 0, weight: 5 },
  ];
  
  let score = 0;
  for (const field of fields) {
    if (field.value && (typeof field.value === 'string' ? field.value.trim().length > 0 : field.value)) {
      score += field.weight;
    }
  }
  
  return score;
}

/**
 * 计算内容质量评分
 */
function calculateContentQuality(resume: Resume): number {
  let totalScore = 0;
  let count = 0;
  
  // 评分工作经历 bullet
  for (const exp of resume.experience) {
    for (const bullet of exp.bullets) {
      if (bullet.trim()) {
        const result = scoreBullet(bullet);
        totalScore += result.score;
        count++;
      }
    }
  }
  
  // 评分项目描述
  for (const project of resume.projects) {
    if (project.description.trim()) {
      // 简化评分：检查长度和关键词
      const desc = project.description;
      let score = 50;
      if (desc.length > 100) score += 20;
      if (desc.length > 200) score += 10;
      if (/\d/.test(desc)) score += 10; // 包含数字
      if (/(实现|完成|负责|开发|设计|优化)/.test(desc)) score += 10; // 包含动词
      totalScore += Math.min(score, 100);
      count++;
    }
  }
  
  return count > 0 ? Math.round(totalScore / count) : 0;
}

/**
 * 计算排版规范评分
 */
function calculateLayoutScore(resume: Resume): number {
  let score = 100;
  
  // 检查模块顺序是否合理
  const currentOrder = resume.moduleOrder;
  
  // 基本信息应该在第一位
  if (currentOrder[0] !== 'basic_info') score -= 10;
  
  // 检查内容长度是否适中
  const totalLength = 
    resume.basic_info.summary.length +
    resume.experience.reduce((sum, exp) => sum + exp.bullets.join('').length, 0) +
    resume.projects.reduce((sum, prj) => sum + prj.description.length, 0);
  
  if (totalLength > 2500) score -= 20; // 内容过长
  if (totalLength < 300) score -= 30; // 内容过短
  
  return Math.max(score, 0);
}

/**
 * 计算关键词覆盖评分
 */
function calculateKeywordsScore(resume: Resume): number {
  const keywords = [
    '项目', '开发', '设计', '实现', '优化', '负责', '完成',
    '团队', '协作', '沟通', '管理', '分析', '解决',
  ];
  
  const allText = [
    resume.basic_info.summary,
    ...resume.experience.flatMap(exp => exp.bullets),
    ...resume.projects.map(prj => prj.description),
  ].join(' ');
  
  let matchedCount = 0;
  for (const keyword of keywords) {
    if (allText.includes(keyword)) matchedCount++;
  }
  
  return Math.round((matchedCount / keywords.length) * 100);
}

/**
 * 生成改进建议
 */
function generateSuggestions(
  resume: Resume,
  completeness: number,
  contentQuality: number,
  layout: number,
  keywords: number
): string[] {
  const suggestions: string[] = [];
  
  // 完整度建议
  if (!resume.basic_info.name.trim()) {
    suggestions.push('填写姓名信息');
  }
  if (!resume.basic_info.title.trim()) {
    suggestions.push('填写求职意向/职位');
  }
  if (!resume.basic_info.email.trim()) {
    suggestions.push('填写邮箱联系方式');
  }
  if (!resume.basic_info.phone.trim()) {
    suggestions.push('填写电话联系方式');
  }
  if (resume.education.length === 0) {
    suggestions.push('添加教育经历');
  }
  if (resume.experience.length === 0) {
    suggestions.push('添加工作/实习经历');
  }
  
  // 内容质量建议
  if (contentQuality < 60) {
    suggestions.push('优化工作经历描述，使用动词开头并包含量化数据');
  }
  if (resume.experience.some(exp => exp.bullets.filter(b => b.trim()).length < 2)) {
    suggestions.push('为每段工作经历添加至少2条 bullet 描述');
  }
  
  // 排版建议
  if (layout < 80) {
    suggestions.push('调整内容长度，保持在适中范围（800-2500字）');
  }
  
  // 关键词建议
  if (keywords < 50) {
    suggestions.push('在描述中使用更多行业关键词（如：项目、开发、优化、负责等）');
  }
  
  return suggestions.slice(0, 5); // 最多返回5条建议
}