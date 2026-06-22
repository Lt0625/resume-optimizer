export interface BasicInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  summary: string;
  avatar: string;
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
  bullets: string[];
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
  level: number;
}

export type TemplateId = 'classic' | 'minimal' | 'creative' | 'tech-blue' | 'executive';
export type FontStyle = 'sans' | 'serif';
export type LayoutMode = 'auto' | 'manual';
export type LayoutLevel = 'relaxed' | 'standard' | 'compact' | 'extra-compact';
export type AvatarShape = 'square' | 'circle';

export interface LayoutConfig {
  fontSize: string;
  lineHeight: number;
  sectionGap: string;
  padding: string;
}

export interface Layout {
  mode: LayoutMode;
  level: LayoutLevel;
  manual: LayoutConfig;
}

export type ModuleName = 'education' | 'experience' | 'projects' | 'skills';

export interface Resume {
  id: string;
  title: string;
  category: string;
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
  createdAt: number;
  updatedAt: number;
}

/** 预设分类 */
export const RESUME_CATEGORIES = [
  '未分类',
  '校招',
  '社招',
  '实习',
  '技术岗',
  '产品岗',
  '设计岗',
  '运营岗',
  '管理岗',
] as const;

/** 获取分类显示颜色 */
export function getCategoryColor(category: string): string {
  const map: Record<string, string> = {
    '未分类': 'bg-gray-100 text-gray-600',
    '校招': 'bg-green-100 text-green-700',
    '社招': 'bg-blue-100 text-blue-700',
    '实习': 'bg-amber-100 text-amber-700',
    '技术岗': 'bg-indigo-100 text-indigo-700',
    '产品岗': 'bg-purple-100 text-purple-700',
    '设计岗': 'bg-pink-100 text-pink-700',
    '运营岗': 'bg-orange-100 text-orange-700',
    '管理岗': 'bg-slate-100 text-slate-700',
  };
  return map[category] ?? 'bg-gray-100 text-gray-600';
}

/** 获取分类色点颜色（用于小圆点，比徽章更深） */
export function getCategoryDotColor(category: string): string {
  const map: Record<string, string> = {
    '未分类': 'bg-gray-400',
    '校招': 'bg-green-500',
    '社招': 'bg-blue-500',
    '实习': 'bg-amber-500',
    '技术岗': 'bg-indigo-500',
    '产品岗': 'bg-purple-500',
    '设计岗': 'bg-pink-500',
    '运营岗': 'bg-orange-500',
    '管理岗': 'bg-slate-500',
  };
  return map[category] ?? 'bg-gray-400';
}

export interface ContentScore {
  score: number;
  issues: string[];
}
