import type { TemplateId } from '../types/resume';

export interface TemplateOption {
  id: TemplateId;
  label: string;
  desc: string;
  color: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  { id: 'classic', label: '经典', desc: '深蓝标题 + 项目符号，专业稳重', color: '#1e40af' },
  { id: 'minimal', label: '简约', desc: '居中对称排版，留白充足', color: '#374151' },
  { id: 'creative', label: '创意', desc: '彩色顶部栏 + 标签化技能', color: '#059669' },
  { id: 'tech-blue', label: '技术·蓝', desc: '左侧技能侧栏，双栏布局', color: '#2563eb' },
  { id: 'executive', label: '睿智·高管', desc: '成果导向，大标题简洁大气', color: '#1e293b' },
];

/** 模板 ID → 中文标签（供 StylePanel 按钮等场景使用） */
export const TEMPLATE_LABELS: Record<TemplateId, string> = {
  classic: '经典',
  minimal: '简约',
  creative: '创意',
  'tech-blue': '技术·蓝',
  executive: '睿智·高管',
};
