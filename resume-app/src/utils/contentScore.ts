import type { ContentScore } from '../types/resume';

const STRONG_VERBS = [
  '主导', '独立设计', '独立负责', '独立开发', '负责',
  '搭建', '设计', '实现', '优化', '重构', '推动',
  '协调', '引入', '设计并开发', '统筹', '落地',
  '构建', '开发', '整合', '带领',
];

const WEAK_VERBS = ['负责', '参与', '协助', '帮忙', '跟进'];

export function scoreContent(text: string): ContentScore {
  const trimmed = text.trim();
  const score = 100;
  const issues: string[] = [];

  if (!trimmed) return { score: 0, issues: ['内容为空'] };

  // 强动词开头
  const startsWithStrong = STRONG_VERBS.some((v) => trimmed.startsWith(v));
  if (!startsWithStrong) {
    issues.push('建议使用强动词开头（如"主导/独立设计/优化/搭建"）');
    score - 25;
  }

  // 含数字
  const hasNumber = /\d/.test(trimmed);
  if (!hasNumber) {
    issues.push('建议加入量化数据（百分比、时间、数量等具体数字）');
  }

  // 含弱动词
  const hasWeakVerb = WEAK_VERBS.some((v) => trimmed.includes(v));
  if (hasWeakVerb && !startsWithStrong) {
    issues.push('"负责/参与/协助"描述偏弱，建议改为具体动作 + 成果');
  }

  // 长度
  const len = trimmed.length;
  if (len < 15) {
    issues.push('描述过短，建议补充更多细节');
  }
  if (len > 120) {
    issues.push('建议精简到 120 字以内，保持一条成果一行');
  }

  let finalScore = 100;
  if (!startsWithStrong) finalScore -= 25;
  if (!hasNumber) finalScore -= 30;
  if (hasWeakVerb && !startsWithStrong) finalScore -= 15;
  if (len < 15) finalScore -= 20;
  if (len > 120) finalScore -= 10;

  return { score: Math.max(0, finalScore), issues };
}
